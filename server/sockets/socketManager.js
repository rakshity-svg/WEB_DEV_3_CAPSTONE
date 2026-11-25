const { Server } = require('socket.io');
const eventBus = require('../events/bookingEvents');
const config = require('../config/env');

let io = null;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: [config.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    socket.on('show:join', ({ showId }) => {
      if (showId) {
        socket.join(`show_${showId}`);
      }
    });

    socket.on('show:leave', ({ showId }) => {
      if (showId) {
        socket.leave(`show_${showId}`);
      }
    });

    socket.on('chat:join', ({ showId, userName }) => {
      if (showId) {
        socket.join(`chat_${showId}`);
        io.to(`chat_${showId}`).emit('chat:system', {
          showId,
          text: `${userName || 'A guest'} joined the discussion.`,
          timestamp: new Date()
        });
      }
    });

    socket.on('chat:leave', ({ showId, userName }) => {
      if (showId) {
        socket.leave(`chat_${showId}`);
        io.to(`chat_${showId}`).emit('chat:system', {
          showId,
          text: `${userName || 'A guest'} left the discussion.`,
          timestamp: new Date()
        });
      }
    });

    socket.on('chat:message', ({ showId, userName, userAvatar, text }) => {
      if (showId && text && text.trim().length > 0) {
        const messagePayload = {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          showId,
          userName: userName || 'Anonymous',
          userAvatar: userAvatar || '',
          text: text.trim(),
          timestamp: new Date()
        };
        io.to(`chat_${showId}`).emit('chat:message', messagePayload);
      }
    });

    socket.on('disconnect', () => {});
  });

  eventBus.on('booking:created', ({ booking, show }) => {
    if (!io) return;
    const showIdStr = (show._id || show).toString();
    io.to(`show_${showIdStr}`).emit('seat:update', {
      showId: showIdStr,
      availableSeats: show.availableSeats,
      bookedSeatNumbers: show.bookedSeatNumbers
    });
    io.emit('booking:notification', {
      type: 'booking_created',
      message: `${booking.seats.length} seat(s) booked for "${show.title}".`,
      showId: showIdStr,
      timestamp: new Date()
    });
  });

  eventBus.on('booking:cancelled', ({ booking, show }) => {
    if (!io) return;
    const showIdStr = (show._id || show).toString();
    io.to(`show_${showIdStr}`).emit('seat:update', {
      showId: showIdStr,
      availableSeats: show.availableSeats,
      bookedSeatNumbers: show.bookedSeatNumbers
    });
    io.emit('booking:notification', {
      type: 'booking_cancelled',
      message: `${booking.seats.length} seat(s) released for "${show.title}".`,
      showId: showIdStr,
      timestamp: new Date()
    });
  });

  eventBus.on('show:updated', ({ showId, show, deleted }) => {
    if (!io) return;
    io.emit('show:updated', {
      showId: showId.toString(),
      show,
      deleted: Boolean(deleted),
      timestamp: new Date()
    });
  });

  return io;
};

const getIO = () => {
  return io;
};

module.exports = {
  initSocket,
  getIO
};
