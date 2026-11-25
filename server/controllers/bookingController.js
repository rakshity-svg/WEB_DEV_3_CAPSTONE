const Booking = require('../models/Booking');
const Show = require('../models/Show');
const eventBus = require('../events/bookingEvents');
const { generateBookingReference } = require('../utils/bookingReference');
const { sendSuccess, sendError } = require('../utils/responseHandler');

const createBooking = async (req, res, next) => {
  try {
    const { showId, seats } = req.body;

    const show = await Show.findOneAndUpdate(
      {
        _id: showId,
        status: 'upcoming',
        availableSeats: { $gte: seats.length },
        bookedSeatNumbers: { $nin: seats }
      },
      {
        $inc: { availableSeats: -seats.length },
        $push: { bookedSeatNumbers: { $each: seats } }
      },
      { new: true }
    );

    if (!show) {
      const existingShow = await Show.findById(showId);
      if (!existingShow) {
        return sendError(res, 404, 'Show not found.');
      }

      if (existingShow.status !== 'upcoming') {
        return sendError(
          res,
          400,
          `Cannot book tickets for a ${existingShow.status} show.`
        );
      }

      const conflictingSeats = seats.filter((seat) =>
        existingShow.bookedSeatNumbers.includes(seat)
      );

      if (conflictingSeats.length > 0) {
        return sendError(
          res,
          409,
          `The following seat(s) have already been booked: ${conflictingSeats.join(
            ', '
          )}.`
        );
      }

      if (existingShow.availableSeats < seats.length) {
        return sendError(
          res,
          409,
          `Only ${existingShow.availableSeats} seat(s) remaining.`
        );
      }

      return sendError(res, 400, 'Unable to reserve seats. Please try again.');
    }

    const totalAmount = seats.length * show.ticketPrice;
    const bookingReference = generateBookingReference();

    const booking = await Booking.create({
      user: req.user._id,
      show: show._id,
      seats,
      totalAmount,
      bookingReference,
      status: 'confirmed'
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('show')
      .populate('user', 'name email');

    eventBus.emit('booking:created', {
      booking: populatedBooking,
      show,
      user: req.user
    });

    return sendSuccess(res, 201, 'Booking created successfully.', {
      booking: populatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('show');

    return sendSuccess(res, 200, 'User bookings retrieved.', {
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .sort({ createdAt: -1 })
      .populate('show')
      .populate('user', 'name email role');

    return sendSuccess(res, 200, 'All bookings retrieved.', {
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('show')
      .populate('user', 'name email');

    if (!booking) {
      return sendError(res, 404, 'Booking not found.');
    }

    if (
      req.user.role !== 'admin' &&
      booking.user._id.toString() !== req.user._id.toString()
    ) {
      return sendError(res, 403, 'Access denied to this booking.');
    }

    return sendSuccess(res, 200, 'Booking retrieved.', { booking });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('show');

    if (!booking) {
      return sendError(res, 404, 'Booking not found.');
    }

    if (
      req.user.role !== 'admin' &&
      booking.user.toString() !== req.user._id.toString()
    ) {
      return sendError(res, 403, 'Access denied to cancel this booking.');
    }

    if (booking.status === 'cancelled') {
      return sendError(res, 400, 'Booking has already been cancelled.');
    }

    booking.status = 'cancelled';
    await booking.save();

    const show = await Show.findByIdAndUpdate(
      booking.show._id || booking.show,
      {
        $inc: { availableSeats: booking.seats.length },
        $pull: { bookedSeatNumbers: { $in: booking.seats } }
      },
      { new: true }
    );

    eventBus.emit('booking:cancelled', {
      booking,
      show,
      user: req.user
    });

    return sendSuccess(res, 200, 'Booking cancelled successfully.', { booking });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking
};
