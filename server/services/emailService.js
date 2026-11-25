const nodemailer = require('nodemailer');
const config = require('../config/env');

let transporter = null;

const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  if (config.EMAIL_USER && config.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      host: config.EMAIL_HOST,
      port: config.EMAIL_PORT,
      secure: config.EMAIL_PORT === 465,
      auth: {
        user: config.EMAIL_USER,
        pass: config.EMAIL_PASS
      }
    });
  }

  return transporter;
};

const sendBookingConfirmation = async ({ booking, show, user }) => {
  const mailTransporter = getTransporter();

  const formattedDate = new Date(show.showTime).toLocaleString('en-US', {
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #e11d48; margin-top: 0;">Booking Confirmed!</h2>
      <p>Hello <strong>${user.name}</strong>,</p>
      <p>Thank you for booking with BookMyShow. Your ticket details are provided below:</p>
      <div style="background-color: #f8fafc; padding: 16px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 6px 0;"><strong>Booking Reference:</strong> <span style="font-family: monospace; font-size: 16px; color: #0284c7;">${booking.bookingReference}</span></p>
        <p style="margin: 6px 0;"><strong>Event:</strong> ${show.title}</p>
        <p style="margin: 6px 0;"><strong>Category:</strong> ${show.category.toUpperCase()}</p>
        <p style="margin: 6px 0;"><strong>Venue:</strong> ${show.venue}, ${show.city}</p>
        <p style="margin: 6px 0;"><strong>Show Time:</strong> ${formattedDate}</p>
        <p style="margin: 6px 0;"><strong>Seats:</strong> ${booking.seats.join(', ')} (${booking.seats.length} seat(s))</p>
        <p style="margin: 6px 0;"><strong>Total Amount:</strong> $${booking.totalAmount.toFixed(2)}</p>
      </div>
      <p style="color: #64748b; font-size: 13px;">Please present this booking reference at the venue gate for entry.</p>
    </div>
  `;

  if (!mailTransporter) {
    return { delivered: false, simulated: true };
  }

  try {
    const info = await mailTransporter.sendMail({
      from: `"BookMyShow Tickets" <${config.EMAIL_USER || 'tickets@bookmyshow.local'}>`,
      to: user.email,
      subject: `Booking Confirmed: ${show.title} [${booking.bookingReference}]`,
      html: htmlContent
    });
    return { delivered: true, messageId: info.messageId };
  } catch (error) {
    return { delivered: false, error: error.message };
  }
};

const sendBookingCancellation = async ({ booking, show, user }) => {
  const mailTransporter = getTransporter();

  const formattedDate = new Date(show.showTime).toLocaleString('en-US', {
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #dc2626; margin-top: 0;">Booking Cancelled</h2>
      <p>Hello <strong>${user.name}</strong>,</p>
      <p>Your booking has been cancelled and the seats have been released back to the event.</p>
      <div style="background-color: #fef2f2; padding: 16px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 6px 0;"><strong>Booking Reference:</strong> <span style="font-family: monospace; font-size: 16px;">${booking.bookingReference}</span></p>
        <p style="margin: 6px 0;"><strong>Event:</strong> ${show.title}</p>
        <p style="margin: 6px 0;"><strong>Venue:</strong> ${show.venue}, ${show.city}</p>
        <p style="margin: 6px 0;"><strong>Show Time:</strong> ${formattedDate}</p>
        <p style="margin: 6px 0;"><strong>Released Seats:</strong> ${booking.seats.join(', ')}</p>
        <p style="margin: 6px 0;"><strong>Refund Amount:</strong> $${booking.totalAmount.toFixed(2)}</p>
      </div>
      <p style="color: #64748b; font-size: 13px;">If this cancellation was not requested by you, please reach out to support immediately.</p>
    </div>
  `;

  if (!mailTransporter) {
    return { delivered: false, simulated: true };
  }

  try {
    const info = await mailTransporter.sendMail({
      from: `"BookMyShow Tickets" <${config.EMAIL_USER || 'tickets@bookmyshow.local'}>`,
      to: user.email,
      subject: `Booking Cancelled: ${show.title} [${booking.bookingReference}]`,
      html: htmlContent
    });
    return { delivered: true, messageId: info.messageId };
  } catch (error) {
    return { delivered: false, error: error.message };
  }
};

module.exports = {
  sendBookingConfirmation,
  sendBookingCancellation
};
