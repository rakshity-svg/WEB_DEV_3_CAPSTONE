import React from 'react';
import { Ticket } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Ticket size={18} color="var(--primary)" />
          <strong style={{ color: '#fff' }}>BookMyShow Event & Ticket Booking Platform</strong>
        </div>
        <div>
          Production Architecture: Node.js • Express • MongoDB • React • Socket.IO • RBAC
        </div>
        <div>
          &copy; {new Date().getFullYear()} BookMyShow Architecture. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
