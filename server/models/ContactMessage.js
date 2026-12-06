import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    subject: { type: String, required: true, enum: ['booking', 'payment', 'provider', 'feedback', 'other'] },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 }
  },
  { timestamps: true }
);

const ContactMessage =
  mongoose.models.ContactMessage ??
  mongoose.model('ContactMessage', contactMessageSchema);

export default ContactMessage;
