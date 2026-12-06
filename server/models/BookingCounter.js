import mongoose from 'mongoose';

const bookingCounterSchema = new mongoose.Schema({
  year: { type: Number, required: true, unique: true },
  sequence: { type: Number, required: true, default: 0 }
});

const BookingCounter =
  mongoose.models.BookingCounter ??
  mongoose.model('BookingCounter', bookingCounterSchema);

export default BookingCounter;
