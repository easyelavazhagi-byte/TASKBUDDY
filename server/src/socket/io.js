import { Server } from 'socket.io';
import { verifyToken } from '../middleware/auth.js';

let ioInstance = null;

/**
 * Initialize Socket.IO with JWT handshake authentication and per-user rooms.
 * @param {import('node:http').Server} httpServer
 * @param {string|string[]} corsOrigin
 */
export function initSocket(httpServer, corsOrigin) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Unauthorized: missing token'));
    }
    try {
      const payload = verifyToken(token);
      socket.userId = Number(payload.sub);
      return next();
    } catch {
      return next(new Error('Unauthorized: invalid token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const room = `user:${socket.userId}`;
    socket.join(room);
    socket.emit('sync:ready', { userId: socket.userId });
  });

  return ioInstance;
}

/**
 * Emit a real-time task event to all connected clients of the owning user.
 * @param {number} userId
 * @param {string} event
 * @param {unknown} payload
 */
export function emitTaskEvent(userId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
}
