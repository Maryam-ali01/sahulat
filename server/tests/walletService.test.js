import assert from 'node:assert/strict';
import { test } from 'node:test';
import mongoose from 'mongoose';
import Wallet from '../models/Wallet.js';
import { chargeBooking } from '../services/walletService.js';

test('concurrent wallet payment retries charge a booking only once', async (t) => {
  const userId = '0123456789abcdef01234567';
  const bookingId = 'abcdefabcdefabcdefabcdef';
  const ledger = { balance: 1000, transactions: [] };
  let debitCount = 0;

  const asWallet = () => ({
    balance: ledger.balance,
    transactions: ledger.transactions.map((transaction) => ({ ...transaction }))
  });

  t.mock.method(Wallet, 'findOneAndUpdate', async (filter, update, options) => {
    if (options?.upsert) return asWallet();

    const transaction = update.$push.transactions;
    const duplicateKey = ledger.transactions.some(
      (entry) => entry.idempotencyKey === transaction.idempotencyKey
    );
    const duplicateBooking = ledger.transactions.some(
      (entry) => String(entry.booking) === String(transaction.booking)
    );
    const charge = Math.abs(update.$inc.balance);
    if (
      duplicateKey ||
      duplicateBooking ||
      ledger.balance < charge
    ) {
      return null;
    }

    ledger.balance -= charge;
    debitCount += 1;
    ledger.transactions.push({
      ...transaction,
      _id: new mongoose.Types.ObjectId()
    });
    return asWallet();
  });
  t.mock.method(Wallet, 'findOne', async () => asWallet());

  const booking = {
    id: bookingId,
    serviceSnapshot: { price: 300 }
  };
  const results = await Promise.all([
    chargeBooking(userId, booking, 'booking-key-0001'),
    chargeBooking(userId, booking, 'booking-key-0001')
  ]);

  assert.equal(ledger.balance, 700);
  assert.equal(debitCount, 1);
  assert.ok(results.every((result) => result.transaction.type === 'booking-payment'));
  assert.ok(results.some((result) => result.idempotent));
});
