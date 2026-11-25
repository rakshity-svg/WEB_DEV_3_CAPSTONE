import React from 'react';
import { Bell, X } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

export const NotificationToast = () => {
  const { notifications, clearNotification } = useSocket();

  if (!notifications || notifications.length === 0) {
    return null;
  }

  return (
    <div className="toast-container">
      {notifications.map((notification) => (
        <div key={notification.id} className="toast">
          <Bell size={18} color="var(--primary-hover)" />
          <div style={{ flex: 1 }}>{notification.message}</div>
          <button
            type="button"
            onClick={() => clearNotification(notification.id)}
            style={{ color: 'var(--text-subtle)', display: 'flex', alignItems: 'center' }}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
