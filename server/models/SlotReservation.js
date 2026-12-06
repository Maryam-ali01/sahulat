import mongoose from 'mongoose';

const slotReservationSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    date: { type: String, required: true },
    time: { type: String, required: true },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null
    },
    state: {
      type: String,
      enum: ['held', 'released'],
      default: 'held'
    }
  },
  { timestamps: true }
);

slotReservationSchema.index(
  { provider: 1, date: 1, time: 1 },
  { unique: true }
);

const SlotReservation =
  mongoose.models.SlotReservation ??
  mongoose.model('SlotReservation', slotReservationSchema);

export default SlotReservation;
