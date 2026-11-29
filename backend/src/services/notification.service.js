import { getSocketServer } from '../config/socket.js';
import { Notification } from '../models/Notification.js';

/**
 * Emits a Socket.IO event strictly to a single authenticated user's room.
 */
export function emitToUser(userId, eventName, payload) {
  const io = getSocketServer();
  if (!io || !userId) return;
  io.to(`user:${userId.toString()}`).emit(eventName, payload);
}

/**
 * Persists a Notification document and pushes it in real time to the user's room.
 */
export async function createAndEmitNotification({
  userId,
  title,
  message,
  type = 'general',
  relatedId = null,
}) {
  if (!userId) return null;

  const notification = await Notification.create({
    userId,
    title,
    message,
    type,
    relatedId,
  });

  emitToUser(userId, 'notification:new', {
    notification: notification.toJSON(),
  });

  return notification;
}
