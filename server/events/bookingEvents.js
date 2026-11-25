const eventBus = require('./eventBus');
const emailService = require('../services/emailService');
const Booking = require('../models/Booking');

eventBus.on('booking:created', async ({ booking, show, user }) => {
  const result = await emailService.sendBookingConfirmation({ booking, show, user });
  if (result && result.delivered) {
    await Booking.findByIdAndUpdate(booking._id, { emailSent: true });
  }
});

eventBus.on('booking:cancelled', async ({ booking, show, user }) => {
  await emailService.sendBookingCancellation({ booking, show, user });
});

module.exports = eventBus;
