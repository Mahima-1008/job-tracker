import { Server } from 'socket.io';
import { env } from './env.js';
import { User } from '../models/User.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/jwt.js';

let ioInstance = null;

function parseCookieHeader(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    if (key) cookies[key] = val;
  }
  return cookies;
}

/**
 * Initializes Socket.IO on the HTTP server with HTTP-only cookie JWT authentication
 * and strict per-user room isolation.
 */
export function initSocketServer(httpServer) {
  const allowedOrigins = env.CLIENT_URL.split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
      credentials: true,
    },
  });

  ioInstance.use(async (socket, next) => {
    try {
      const cookies = parseCookieHeader(socket.handshake.headers?.cookie || '');
      const token = cookies[AUTH_COOKIE_NAME];
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = verifyAuthToken(token);
      const user = await User.findById(decoded.sub).select('_id name email');
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      next();
    } catch {
      next(new Error('Invalid or expired session'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const userRoom = `user:${socket.userId}`;
    socket.join(userRoom);
  });

  return ioInstance;
}

export function getSocketServer() {
  return ioInstance;
}
