import mongoose from 'mongoose';
import Availability from '../models/Availability.js';
import Booking, { bookingStatuses } from '../models/Booking.js';
import BookingCounter from '../models/BookingCounter.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Service from '../models/Service.js';
import SlotReservation from '../models/SlotReservation.js';
import { createNotification } from '../services/notificationService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const transitions = {
  Requested: ['Accepted', 'Cancelled'],
  Accepted: ['On the way', 'Cancelled'],
  'On the way': ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
  Completed: [],
  Cancelled: []
};

function isValidDateAndTime(date, time) {
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    typeof time !== 'string' ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  ) {
    return false;
  }
  const parsed = new Date(`${date}T${time}:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

async function allocateTrackingNumber() {
  const year = new Date().getFullYear();
  const counter = await BookingCounter.findOneAndUpdate(
    { year },
    { $inc: { sequence: 1 }, $setOnInsert: { year } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return `SH-${year}-${String(counter.sequence).padStart(4, '0')}`;
}

async function transitionBooking({ booking, actor, nextStatus, note }) {
  if (!bookingStatuses.includes(nextStatus)) {
    throw new AppError('Invalid booking status.', 400);
  }
  if (!transitions[booking.status]?.includes(nextStatus)) {
    throw new AppError(`Booking cannot move from ${booking.status} to ${nextStatus}.`, 409);
  }

  const updated = await Booking.findOneAndUpdate(
    {
      _id: booking.id,
      status: booking.status,
      ...(nextStatus === 'Cancelled' ? { paymentStatus: 'pending' } : {})
    },
    {
      status: nextStatus,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: actor.id,
          changedAt: new Date(),
          note
        }
      }
    },
    { new: true, runValidators: true }
  )
    .populate('customer', 'name')
    .populate('provider', 'name');

  if (!updated) {
    throw new AppError(
      'Booking status or payment changed concurrently; reload and try again.',
      409
    );
  }

  if (nextStatus === 'Cancelled') {
    await SlotReservation.findOneAndUpdate(
      { provider: booking.provider, booking: booking.id, state: 'held' },
      { state: 'released', booking: null }
    );
  }

  const io = actor.request.app.get('io');
  await createNotification(io, {
    recipient: booking.customer,
    type: 'booking-status',
    title: `Booking ${nextStatus}`,
    message: `Your booking ${booking.trackingNumber} is now ${nextStatus}.`,
    data: { bookingId: booking.id, trackingNumber: booking.trackingNumber, status: nextStatus }
  });
  if (String(booking.provider) !== String(booking.customer)) {
    await createNotification(io, {
      recipient: booking.provider,
      type: 'booking-status',
      title: `Booking ${nextStatus}`,
      message: `Booking ${booking.trackingNumber} is now ${nextStatus}.`,
      data: { bookingId: booking.id, trackingNumber: booking.trackingNumber, status: nextStatus }
    });
  }

  io?.to(`booking:${booking.id}`).emit('booking:status', {
    id: booking.id,
    trackingNumber: booking.trackingNumber,
    status: updated.status,
    statusHistory: updated.statusHistory
  });

  return updated;
}

export const createBooking = asyncHandler(async (req, res) => {
  const { serviceId, area, address, scheduledDate, scheduledTime, notes = '', urgent = false } = req.body ?? {};
  if (
    !mongoose.isValidObjectId(serviceId) ||
    typeof area !== 'string' ||
    !area.trim() ||
    typeof address !== 'string' ||
    address.trim().length < 5 ||
    address.length > 500 ||
    !isValidDateAndTime(scheduledDate, scheduledTime)
  ) {
    throw new AppError('Provide a service, area, address, and valid scheduled date/time.', 400);
  }
  if (typeof notes !== 'string' || notes.length > 2000 || typeof urgent !== 'boolean') {
    throw new AppError('Provide valid booking notes and urgency.', 400);
  }

  const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}:00.000Z`);
  if (scheduledFor <= new Date()) {
    throw new AppError('Booking time must be in the future.', 400);
  }

  const service = await Service.findOne({ _id: serviceId, active: true });
  if (!service) throw new AppError('Active service not found.', 404);
  if (!service.areas.includes(area.trim())) {
    throw new AppError('This service is not available in the selected area.', 400);
  }
  const provider = await ProviderProfile.findOne({
    user: service.provider,
    verificationStatus: 'verified'
  });
  if (!provider) throw new AppError('Selected service provider is not verified.', 409);

  const availability = await Availability.findOne({
    provider: service.provider,
    date: scheduledDate,
    time: scheduledTime
  });
  if (!availability) throw new AppError('Provider has no availability for this time.', 409);

  const trackingNumber = await allocateTrackingNumber();
  const booking = new Booking({
    trackingNumber,
    customer: req.user.id,
    provider: service.provider,
    service: service.id,
    serviceSnapshot: {
      name: service.name,
      category: service.category,
      price: service.minPrice + 100 + (urgent ? 500 : 0)
    },
    area: area.trim(),
    address: address.trim(),
    notes: notes.trim(),
    urgent,
    scheduledFor,
    status: 'Requested',
    statusHistory: [
      {
        status: 'Requested',
        changedBy: req.user.id,
        changedAt: new Date(),
        note: 'Booking created'
      }
    ]
  });

  try {
    await SlotReservation.findOneAndUpdate(
      {
        provider: service.provider,
        date: scheduledDate,
        time: scheduledTime,
        state: 'released'
      },
      {
        $set: { state: 'held', booking: booking.id },
        $setOnInsert: {
          provider: service.provider,
          date: scheduledDate,
          time: scheduledTime
        }
      },
      { upsert: true, new: true, runValidators: true }
    );
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('This provider slot has already been booked.', 409);
    }
    throw error;
  }

  try {
    await booking.save();
  } catch (error) {
    await SlotReservation.findOneAndUpdate(
      { provider: service.provider, date: scheduledDate, time: scheduledTime, booking: booking.id },
      { state: 'released', booking: null }
    );
    throw error;
  }

  const io = req.app.get('io');
  await createNotification(io, {
    recipient: service.provider,
    type: 'booking-created',
    title: 'New booking request',
    message: `A customer requested ${service.name} (${trackingNumber}).`,
    data: { bookingId: booking.id, trackingNumber }
  });

  return res.status(201).json({
    success: true,
    data: { booking }
  });
});

export const listBookings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit ?? '20', 10) || 20));
  const filter = {};

  if (req.user.role === 'customer') filter.customer = req.user.id;
  if (req.user.role === 'provider') filter.provider = req.user.id;
  if (req.query.status) {
    if (!bookingStatuses.includes(req.query.status)) {
      throw new AppError('Invalid booking status filter.', 400);
    }
    filter.status = req.query.status;
  }
  if (req.query.area) filter.area = req.query.area;

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('customer', 'name')
      .populate('provider', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Booking.countDocuments(filter)
  ]);

  return res.json({
    success: true,
    data: { bookings, pagination: { page, limit, total } }
  });
});

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('customer', 'name')
    .populate('provider', 'name')
    .populate('statusHistory.changedBy', 'name role');
  if (!booking) throw new AppError('Booking not found.', 404);
  if (
    req.user.role !== 'admin' &&
    String(booking.customer?._id ?? booking.customer) !== String(req.user.id) &&
    String(booking.provider?._id ?? booking.provider) !== String(req.user.id)
  ) {
    throw new AppError('You do not have access to this booking.', 403);
  }

  return res.json({ success: true, data: booking });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body ?? {};
  if (typeof note !== 'string' || note.length > 500) {
    throw new AppError('Status note must be 500 characters or fewer.', 400);
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError('Booking not found.', 404);
  if (req.user.role === 'provider' && String(booking.provider) !== String(req.user.id)) {
    throw new AppError('You do not own this booking.', 403);
  }
  if (req.user.role === 'admin' && !transitions[booking.status]?.includes(status)) {
    throw new AppError(`Booking cannot move from ${booking.status} to ${status}.`, 409);
  }

  const updated = await transitionBooking({
    booking,
    actor: { id: req.user.id, request: req },
    nextStatus: status,
    note: note.trim()
  });

  return res.json({ success: true, data: updated });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    customer: req.user.id
  });
  if (!booking) throw new AppError('Booking not found or not owned by this customer.', 404);

  const updated = await transitionBooking({
    booking,
    actor: { id: req.user.id, request: req },
    nextStatus: 'Cancelled',
    note: typeof req.body?.note === 'string' ? req.body.note.slice(0, 500) : ''
  });

  return res.json({ success: true, data: updated });
});
