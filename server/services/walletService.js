import mongoose from 'mongoose';
import Wallet from '../models/Wallet.js';
import { AppError } from '../utils/AppError.js';

export async function ensureWallet(userId) {
  return Wallet.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, balance: 0 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

function findByKey(wallet, idempotencyKey) {
  return wallet.transactions.find(
    (transaction) => transaction.idempotencyKey === idempotencyKey
  );
}

export async function addDemoCredit(userId, amount, idempotencyKey) {
  const wallet = await ensureWallet(userId);
  const existing = findByKey(wallet, idempotencyKey);
  if (existing) {
    if (existing.type !== 'credit' || existing.amount !== amount) {
      throw new AppError('Idempotency key was already used for a different operation.', 409);
    }
    return { wallet, transaction: existing, idempotent: true };
  }

  const updated = await Wallet.findOneAndUpdate(
    { user: userId, 'transactions.idempotencyKey': { $ne: idempotencyKey } },
    {
      $inc: { balance: amount },
      $push: {
        transactions: {
          idempotencyKey,
          type: 'credit',
          amount,
          createdAt: new Date()
        }
      }
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    const current = await Wallet.findOne({ user: userId });
    const duplicate = current && findByKey(current, idempotencyKey);
    if (duplicate?.type === 'credit' && duplicate.amount === amount) {
      return { wallet: current, transaction: duplicate, idempotent: true };
    }
    throw new AppError('Idempotency key was already used.', 409);
  }

  const transaction = updated.transactions[updated.transactions.length - 1];
  return { wallet: updated, transaction, idempotent: false };
}

export async function chargeBooking(userId, booking, idempotencyKey) {
  const wallet = await ensureWallet(userId);
  const existingKey = findByKey(wallet, idempotencyKey);
  if (existingKey) {
    if (
      existingKey.type !== 'booking-payment' ||
      String(existingKey.booking) !== String(booking.id) ||
      existingKey.amount !== booking.serviceSnapshot.price
    ) {
      throw new AppError('Idempotency key was already used for a different operation.', 409);
    }
    return { wallet, transaction: existingKey, idempotent: true };
  }

  const existingPayment = wallet.transactions.find(
    (transaction) =>
      transaction.type === 'booking-payment' &&
      String(transaction.booking) === String(booking.id)
  );
  if (existingPayment) {
    return { wallet, transaction: existingPayment, idempotent: true };
  }

  const updated = await Wallet.findOneAndUpdate(
    {
      user: userId,
      balance: { $gte: booking.serviceSnapshot.price },
      'transactions.idempotencyKey': { $ne: idempotencyKey },
      'transactions.booking': { $ne: booking.id }
    },
    {
      $inc: { balance: -booking.serviceSnapshot.price },
      $push: {
        transactions: {
          idempotencyKey,
          type: 'booking-payment',
          amount: booking.serviceSnapshot.price,
          booking: new mongoose.Types.ObjectId(booking.id),
          createdAt: new Date()
        }
      }
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    const current = await Wallet.findOne({ user: userId });
    const sameKey = current && findByKey(current, idempotencyKey);
    if (sameKey) {
      if (
        sameKey.type === 'booking-payment' &&
        String(sameKey.booking) === String(booking.id) &&
        sameKey.amount === booking.serviceSnapshot.price
      ) {
        return { wallet: current, transaction: sameKey, idempotent: true };
      }
      throw new AppError('Idempotency key was already used for a different operation.', 409);
    }

    const sameBooking = current?.transactions.find(
      (transaction) =>
        transaction.type === 'booking-payment' &&
        String(transaction.booking) === String(booking.id)
    );
    if (sameBooking) {
      return { wallet: current, transaction: sameBooking, idempotent: true };
    }
    if (!current || current.balance < booking.serviceSnapshot.price) {
      throw new AppError('Insufficient Sahulat Wallet balance.', 402);
    }
    throw new AppError('Payment could not be applied; retry with the same idempotency key.', 409);
  }

  const transaction = updated.transactions[updated.transactions.length - 1];
  return { wallet: updated, transaction, idempotent: false };
}
