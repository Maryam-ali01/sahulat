import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function dateFilter(query) {
  const filter = {};
  if (query.from) {
    const from = new Date(query.from);
    if (Number.isNaN(from.getTime())) throw new AppError('Invalid from date.', 400);
    filter.$gte = from;
  }
  if (query.to) {
    const to = new Date(query.to);
    if (Number.isNaN(to.getTime())) throw new AppError('Invalid to date.', 400);
    to.setHours(23, 59, 59, 999);
    filter.$lte = to;
  }
  if (filter.$gte && filter.$lte && filter.$gte > filter.$lte) {
    throw new AppError('The from date must be on or before the to date.', 400);
  }
  return Object.keys(filter).length ? filter : undefined;
}

export const getDashboard = asyncHandler(async (req, res) => {
  const match = {};
  const createdAt = dateFilter(req.query);
  if (createdAt) match.createdAt = createdAt;
  if (req.query.area) match.area = req.query.area;
  if (req.query.category) match['serviceSnapshot.category'] = req.query.category;

  const [totalBookings, statuses, categories, areas, revenue] = await Promise.all([
    Booking.countDocuments(match),
    Booking.aggregate([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Booking.aggregate([
      { $match: match },
      { $group: { _id: '$serviceSnapshot.category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Booking.aggregate([
      { $match: match },
      { $group: { _id: '$area', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Booking.aggregate([
      { $match: { ...match, paymentStatus: 'paid' } },
      {
        $group: {
          _id: null,
          amount: { $sum: '$serviceSnapshot.price' },
          payments: { $sum: 1 }
        }
      }
    ])
  ]);

  return res.json({
    success: true,
    data: {
      totalBookings,
      byStatus: statuses,
      byCategory: categories,
      byArea: areas,
      simulatedRevenuePkr: revenue[0]?.amount ?? 0,
      paidBookings: revenue[0]?.payments ?? 0
    }
  });
});

export const searchBookings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit ?? '25', 10) || 25));
  const filter = {};
  const createdAt = dateFilter(req.query);
  if (createdAt) filter.createdAt = createdAt;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.area) filter.area = req.query.area;
  if (req.query.category) filter['serviceSnapshot.category'] = req.query.category;

  if (req.query.search) {
    const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expression = new RegExp(escaped, 'i');
    filter.$or = [
      { trackingNumber: expression },
      { area: expression },
      { 'serviceSnapshot.name': expression }
    ];
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('customer', 'name email')
      .populate('provider', 'name email')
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

export const listCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit ?? '100', 10) || 100));
  const filter = { role: 'customer' };
  if (req.query.search) {
    const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expression = new RegExp(escaped, 'i');
    filter.$or = [{ name: expression }, { email: expression }];
  }
  const [customers, total] = await Promise.all([
    User.find(filter)
      .select('name email phone area createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter)
  ]);
  return res.json({
    success: true,
    data: { customers, pagination: { page, limit, total } }
  });
});

export const exportBookingReport = asyncHandler(async (req, res) => {
  const match = {};
  const createdAt = dateFilter(req.query);
  if (createdAt) match.createdAt = createdAt;
  if (req.query.area) match.area = req.query.area;
  if (req.query.category) match['serviceSnapshot.category'] = req.query.category;

  const bookings = await Booking.find(match)
    .select('trackingNumber status area serviceSnapshot paymentStatus scheduledFor createdAt')
    .sort({ createdAt: -1 })
    .limit(10000)
    .lean();

  const columns = [
    'trackingNumber',
    'status',
    'area',
    'category',
    'service',
    'amountPkr',
    'paymentStatus',
    'scheduledFor',
    'createdAt'
  ];
  const escape = (value) => {
    let text = String(value ?? '');
    if (/^[\t\r=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const rows = bookings.map((booking) => [
    booking.trackingNumber,
    booking.status,
    booking.area,
    booking.serviceSnapshot.category,
    booking.serviceSnapshot.name,
    booking.serviceSnapshot.price,
    booking.paymentStatus,
    booking.scheduledFor.toISOString(),
    booking.createdAt.toISOString()
  ]);

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="sahulat-bookings.csv"');
  return res.send([columns, ...rows].map((row) => row.map(escape).join(',')).join('\r\n'));
});
