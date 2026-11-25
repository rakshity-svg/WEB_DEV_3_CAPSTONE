import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getSocket } from '../sockets/socket';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const socketInstance = getSocket();
    setSocket(socketInstance);

    const handleBookingNotification = (data) => {
      const newNotification = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        message: data.message,
        type: data.type || 'info',
        showId: data.showId,
        timestamp: data.timestamp || new Date()
      };

      setNotifications((prev) => [newNotification, ...prev.slice(0, 4)]);

      setTimeout(() => {
        setNotifications((prev) => prev.filter((item) => item.id !== newNotification.id));
      }, 5000);
    };

    socketInstance.on('booking:notification', handleBookingNotification);

    return () => {
      socketInstance.off('booking:notification', handleBookingNotification);
    };
  }, []);

  const clearNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = {
    socket,
    notifications,
    clearNotification
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
