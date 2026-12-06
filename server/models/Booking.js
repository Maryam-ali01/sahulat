import mongoose from 'mongoose';

export const bookingStatuses = [
  'Requested',
  'Accepted',
  'On the way',
  'In Progress',
  'Completed',
  'Cancelled'
];

const historyEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: bookingStatuses, required: true },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    note: { type: String, maxlength: 500, default: '' },
    changedAt: { type: Date, required: true, default: Date.now }
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    trackingNumber: { type: String, required: true, unique: true, index: true },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true
    },
    serviceSnapshot: {
      name: { type: String, required: true },
      category: { type: String, required: true },
      price: { type: Number, required: true, min: 1 }
    },
    area: { type: String, required: true, trim: true, maxlength: 100 },
    address: { type: String, required: true, trim: true, maxlength: 500 },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
    urgent: { type: Boolean, default: false },
    scheduledFor: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: bookingStatuses,
      default: 'Requested',
      index: true
    },
    statusHistory: {
      type: [historyEntrySchema],
      required: true,
      default: []
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'processing', 'paid'],
      default: 'pending',
      index: true
    },
    paymentIdempotencyKey: { type: String, default: null },
    paymentTransactionId: { type: String, default: null }
  },
  { timestamps: true }
);

bookingSchema.index({ customer: 1, createdAt: -1 });
bookingSchema.index({ provider: 1, createdAt: -1 });

const Booking = mongoose.models.Booking ?? mongoose.model('Booking', bookingSchema);

export default Booking;
