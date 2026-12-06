import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    date: { type: String, required: true },
    time: { type: String, required: true }
  },
  { timestamps: true }
);

availabilitySchema.index(
  { provider: 1, date: 1, time: 1 },
  { unique: true }
);

const Availability =
  mongoose.models.Availability ??
  mongoose.model('Availability', availabilitySchema);

export default Availability;
