import Notification from '../models/Notification.js';

export async function createNotification(io, notification) {
  const saved = await Notification.create(notification);
  io?.to(`user:${saved.recipient}`).emit('notification:new', saved);
  return saved;
}
