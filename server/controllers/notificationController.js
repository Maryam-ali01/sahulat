import Notification from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit ?? '20', 10) || 20));
  const filter = { recipient: req.user.id };

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Notification.countDocuments({ ...filter, readAt: null })
  ]);

  return res.json({
    success: true,
    data: { notifications, unreadCount, page, limit }
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user.id, readAt: null },
    { readAt: new Date() },
    { new: true }
  );
  if (!notification) {
    const exists = await Notification.exists({
      _id: req.params.id,
      recipient: req.user.id
    });
    if (!exists) throw new AppError('Notification not found.', 404);
    return res.json({ success: true, data: { alreadyRead: true } });
  }

  return res.json({ success: true, data: notification });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { recipient: req.user.id, readAt: null },
    { readAt: new Date() }
  );
  return res.json({
    success: true,
    data: { modifiedCount: result.modifiedCount }
  });
});
