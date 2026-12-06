import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

export function initializeSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientUrls,
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      const authorization = socket.handshake.headers.authorization;
      const token =
        socket.handshake.auth?.token ??
        (authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : null);

      if (!token || !env.jwtSecretConfigured) {
        return next(new Error('Authentication required.'));
      }

      const payload = jwt.verify(token, env.jwtSecret);
      if (!payload || typeof payload !== 'object' || typeof payload.sub !== 'string') {
        return next(new Error('Invalid authentication token.'));
      }

      const user = await User.findById(payload.sub).select('name role');
      if (!user) return next(new Error('Account not found.'));

      socket.data.user = { id: user.id, role: user.role, name: user.name };
      return next();
    } catch (error) {
      console.warn(`Socket authentication rejected: ${error.message}`);
      return next(new Error('Invalid or expired authentication token.'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.data.user.id}`);
    if (socket.data.user.role === 'admin') {
      socket.join('admins');
    }

    console.info(`Socket connected: ${socket.id}`);
    socket.on('booking:watch', async (bookingId, acknowledge) => {
      try {
        if (typeof acknowledge !== 'function') return;
        const booking = await Booking.findOne({
          _id: bookingId,
          $or: [
            { customer: socket.data.user.id },
            { provider: socket.data.user.id }
          ]
        }).select('_id status trackingNumber');

        if (!booking && socket.data.user.role !== 'admin') {
          acknowledge({ success: false, error: 'Booking not found or access denied.' });
          return;
        }

        if (booking) {
          socket.join(`booking:${booking.id}`);
          acknowledge({
            success: true,
            data: {
              bookingId: booking.id,
              trackingNumber: booking.trackingNumber,
              status: booking.status
            }
          });
        } else {
          acknowledge({ success: false, error: 'Booking not found.' });
        }
      } catch (error) {
        console.error('Socket booking subscription failed:', error);
        acknowledge({ success: false, error: 'Could not subscribe to booking updates.' });
      }
    });

    socket.on('disconnect', (reason) => {
      console.info(`Socket disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
}
