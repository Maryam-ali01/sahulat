import mongoose from 'mongoose';

const walletTransactionSchema = new mongoose.Schema(
  {
    idempotencyKey: { type: String, required: true },
    type: { type: String, enum: ['credit', 'booking-payment'], required: true },
    amount: { type: Number, required: true, min: 1 },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null
    },
    createdAt: { type: Date, required: true, default: Date.now }
  },
  { _id: true }
);

const walletSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    balance: { type: Number, min: 0, default: 0 },
    transactions: { type: [walletTransactionSchema], default: [] }
  },
  { timestamps: true }
);

const Wallet = mongoose.models.Wallet ?? mongoose.model('Wallet', walletSchema);

export default Wallet;
