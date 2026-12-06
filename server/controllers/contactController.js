import ContactMessage from '../models/ContactMessage.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createContactMessage = asyncHandler(async (req, res) => {
  const { name, email, phone = '', subject, message } = req.body ?? {};
  if (
    typeof name !== 'string' ||
    name.trim().length < 2 ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof phone !== 'string' ||
    typeof subject !== 'string' ||
    typeof message !== 'string' ||
    message.trim().length < 10
  ) {
    throw new AppError('Provide a valid name, email, subject, and message.', 400);
  }

  const contact = await ContactMessage.create({
    name,
    email,
    phone,
    subject,
    message
  });
  return res.status(201).json({
    success: true,
    data: { id: contact.id, receivedAt: contact.createdAt }
  });
});
