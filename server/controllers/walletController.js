import Booking from '../models/Booking.js';
import Wallet from '../models/Wallet.js';
import { env } from '../config/env.js';
import { createNotification } from '../services/notificationService.js';
import { addDemoCredit, chargeBooking, ensureWallet } from '../services/walletService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function idempotencyKey(req) {
  const key = req.get('Idempotency-Key');
  if (typeof key !== 'string' || !/^[A-Za-z0-9._:-]{8,128}$/.test(key)) {
    throw new AppError('Provide an Idempotency-Key header (8-128 safe characters).', 400);
  }
  return key;
}

export const getMyWallet = asyncHandler(async (req, res) => {
  const wallet = await ensureWallet(req.user.id);
  return res.json({
    success: true,
    data: {
      balance: wallet.balance,
      currency: 'PKR',
      transactions: wallet.transactions.slice(-50).reverse()
    }
  });
});

export const addDemoWalletCredit = asyncHandler(async (req, res) => {
  if (env.nodeEnv !== 'development') {
    throw new AppError('Simulated wallet credits are disabled in production.', 403);
  }
  const amount = Number(req.body?.amount);
  if (!Number.isSafeInteger(amount) || amount < 100 || amount > 100000) {
    throw new AppError('Demo credit must be a whole PKR amount from 100 to 100000.', 400);
  }

  const result = await addDemoCredit(req.user.id, amount, idempotencyKey(req));
  return res.status(result.idempotent ? 200 : 201).json({
    success: true,
    data: {
      simulated: true,
      balance: result.wallet.balance,
      transaction: result.transaction
    }
  });
});

export const payForBooking = asyncHandler(async (req, res) => {
  let booking = await Booking.findOne({
    _id: req.params.bookingId,
    customer: req.user.id
  });
  if (!booking) throw new AppError('Booking not found or not owned by this customer.', 404);
  if (booking.status === 'Cancelled') {
    throw new AppError('Cancelled bookings cannot be paid.', 409);
  }

  const key = idempotencyKey(req);
  if (booking.paymentStatus === 'pending') {
    const claimed = await Booking.findOneAndUpdate(
      {
        _id: booking.id,
        customer: req.user.id,
        status: { $ne: 'Cancelled' },
        paymentStatus: 'pending'
      },
      {
        paymentStatus: 'processing',
        paymentIdempotencyKey: key
      },
      { new: true }
    );
    if (claimed) {
      booking = claimed;
    } else {
      booking = await Booking.findById(booking.id);
    }
  }

  if (!booking || booking.status === 'Cancelled') {
    throw new AppError('Cancelled bookings cannot be paid.', 409);
  }
  if (booking.paymentStatus === 'processing' && booking.paymentIdempotencyKey !== key) {
    throw new AppError('A payment is already being processed; retry with its original idempotency key.', 409);
  }

  let result;
  try {
    result = await chargeBooking(req.user.id, booking, key);
  } catch (error) {
    if ([402, 409].includes(error.statusCode)) {
      await Booking.findOneAndUpdate(
        {
          _id: booking.id,
          paymentStatus: 'processing',
          paymentIdempotencyKey: key
        },
        {
          paymentStatus: 'pending',
          $unset: { paymentIdempotencyKey: 1 }
        }
      );
    }
    throw error;
  }
  const updatedBooking = await Booking.findOneAndUpdate(
    {
      _id: booking.id,
      paymentStatus: 'processing',
      paymentIdempotencyKey: key
    },
    {
      paymentStatus: 'paid',
      paymentTransactionId: String(result.transaction.id)
    },
    { new: true }
  );

  if (!updatedBooking && booking.paymentStatus !== 'paid') {
    const latest = await Booking.findById(booking.id);
    if (latest?.paymentStatus !== 'paid') {
      throw new AppError('Wallet was charged but booking receipt could not be finalized; retry using the same idempotency key.', 503);
    }
  }

  if (!result.idempotent || booking.paymentStatus === 'processing') {
    await createNotification(req.app.get('io'), {
      recipient: req.user.id,
      type: 'payment',
      title: 'Wallet payment successful',
      message: `Payment for booking ${booking.trackingNumber} was recorded.`,
      data: { bookingId: booking.id, trackingNumber: booking.trackingNumber }
    });
  }

  return res.status(result.idempotent ? 200 : 201).json({
    success: true,
    data: {
      simulated: true,
      receipt: {
        bookingId: booking.id,
        trackingNumber: booking.trackingNumber,
        amount: booking.serviceSnapshot.price,
        currency: 'PKR',
        paymentMethod: 'Sahulat Wallet',
        transactionId: String(result.transaction.id),
        paidAt: result.transaction.createdAt
      },
      walletBalance: result.wallet.balance
    }
  });
});

export const getBookingReceipt = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.bookingId);
  if (!booking) throw new AppError('Booking not found.', 404);
  if (String(booking.customer) !== String(req.user.id) && req.user.role !== 'admin') {
    throw new AppError('You do not have access to this receipt.', 403);
  }
  if (booking.paymentStatus !== 'paid') {
    throw new AppError('No wallet payment receipt exists for this booking.', 404);
  }

  const wallet = await Wallet.findOne({ user: booking.customer });
  const transaction = wallet?.transactions.id(booking.paymentTransactionId);
  if (!transaction || transaction.type !== 'booking-payment') {
    throw new AppError('Payment transaction was not found.', 404);
  }

  return res.json({
    success: true,
    data: {
      bookingId: booking.id,
      trackingNumber: booking.trackingNumber,
      amount: transaction.amount,
      currency: 'PKR',
      paymentMethod: 'Sahulat Wallet',
      transactionId: String(transaction.id),
      paidAt: transaction.createdAt,
      status: booking.paymentStatus
    }
  });
});
