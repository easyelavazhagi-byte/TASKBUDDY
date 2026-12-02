import { io } from 'socket.io-client';

/**
 * Create an authenticated Socket.IO client connected to the same origin (proxied in Vite dev).
 * @param {string} token
 */
export function createTaskSocket(token) {
  return io('/', {
    auth: { token },
    transports: ['websocket', 'polling'],
  });
}
