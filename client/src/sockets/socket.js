import { io } from 'socket.io-client';
import { getSocketBaseUrl } from '../api/config';

const socketUrl = getSocketBaseUrl();

let socketInstance = null;

export const getSocket = () => {
  if (!socketInstance) {
    socketInstance = io(socketUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });
  }
  return socketInstance;
};
