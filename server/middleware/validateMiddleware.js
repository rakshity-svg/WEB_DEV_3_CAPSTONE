const mongoose = require('mongoose');
const { sendError } = require('../utils/responseHandler');

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long.');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push('Valid email address is required.');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (errors.length > 0) {
    return sendError(res, 400, 'Invalid registration payload.', errors);
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push('Valid email address is required.');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return sendError(res, 400, 'Invalid login payload.', errors);
  }

  next();
};

const validateShow = (req, res, next) => {
  const {
    title,
    description,
    category,
    venue,
    city,
    showTime,
    totalSeats,
    ticketPrice
  } = req.body;
  const errors = [];

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    errors.push('Show title is required.');
  }

  if (!description || typeof description !== 'string') {
    errors.push('Show description is required.');
  }

  const validCategories = ['movie', 'concert', 'comedy', 'sports'];
  if (!category || !validCategories.includes(String(category).toLowerCase())) {
    errors.push(`Category must be one of: ${validCategories.join(', ')}.`);
  }

  if (!venue || typeof venue !== 'string') {
    errors.push('Venue is required.');
  }

  if (!city || typeof city !== 'string') {
    errors.push('City is required.');
  }

  const parsedDate = new Date(showTime);
  if (!showTime || isNaN(parsedDate.getTime())) {
    errors.push('A valid show date and time is required.');
  }

  if (totalSeats === undefined || Number(totalSeats) <= 0 || !Number.isInteger(Number(totalSeats))) {
    errors.push('Total seats must be a positive integer.');
  }

  if (ticketPrice === undefined || Number(ticketPrice) < 0 || isNaN(Number(ticketPrice))) {
    errors.push('Ticket price must be a non-negative number.');
  }

  if (errors.length > 0) {
    return sendError(res, 400, 'Invalid show payload.', errors);
  }

  next();
};

const validateBooking = (req, res, next) => {
  const { showId, seats } = req.body;
  const errors = [];

  if (!showId || !mongoose.Types.ObjectId.isValid(showId)) {
    errors.push('A valid showId is required.');
  }

  if (!Array.isArray(seats) || seats.length === 0) {
    errors.push('At least one seat identifier must be selected.');
  } else {
    const hasInvalidSeat = seats.some(
      (seat) => typeof seat !== 'string' || seat.trim().length === 0
    );
    if (hasInvalidSeat) {
      errors.push('All seat identifiers must be non-empty strings.');
    }
    const uniqueSeats = new Set(seats);
    if (uniqueSeats.size !== seats.length) {
      errors.push('Duplicate seats selected in the same booking request.');
    }
  }

  if (errors.length > 0) {
    return sendError(res, 400, 'Invalid booking payload.', errors);
  }

  next();
};

const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, `Invalid ${paramName} parameter.`);
    }
    next();
  };
};

module.exports = {
  validateRegister,
  validateLogin,
  validateShow,
  validateBooking,
  validateObjectId
};
