const Show = require('../models/Show');
const Booking = require('../models/Booking');
const eventBus = require('../events/bookingEvents');
const { sendSuccess, sendError } = require('../utils/responseHandler');

const getShows = async (req, res, next) => {
  try {
    const { category, city, search, date } = req.query;
    const filter = {};

    if (category) {
      filter.category = String(category).toLowerCase().trim();
    }

    if (city) {
      filter.city = new RegExp(`^${city.trim()}$`, 'i');
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { venue: searchRegex },
        { city: searchRegex }
      ];
    }

    if (date) {
      const startDate = new Date(date);
      if (!isNaN(startDate.getTime())) {
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 1);
        filter.showTime = { $gte: startDate, $lt: endDate };
      }
    }

    const shows = await Show.find(filter)
      .sort({ showTime: 1 })
      .populate('createdBy', 'name email');

    return sendSuccess(res, 200, 'Shows retrieved successfully.', {
      count: shows.length,
      shows
    });
  } catch (error) {
    next(error);
  }
};

const getShowById = async (req, res, next) => {
  try {
    const show = await Show.findById(req.params.id).populate(
      'createdBy',
      'name email'
    );

    if (!show) {
      return sendError(res, 404, 'Show not found.');
    }

    return sendSuccess(res, 200, 'Show details retrieved.', { show });
  } catch (error) {
    next(error);
  }
};

const createShow = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      venue,
      city,
      showTime,
      totalSeats,
      ticketPrice,
      posterUrl
    } = req.body;

    const parsedSeats = Number(totalSeats);
    const parsedPrice = Number(ticketPrice);

    const show = await Show.create({
      title: title.trim(),
      description: description.trim(),
      category: category.toLowerCase().trim(),
      venue: venue.trim(),
      city: city.trim().toLowerCase(),
      showTime: new Date(showTime),
      totalSeats: parsedSeats,
      availableSeats: parsedSeats,
      bookedSeatNumbers: [],
      ticketPrice: parsedPrice,
      createdBy: req.user._id,
      status: 'upcoming',
      posterUrl: posterUrl ? posterUrl.trim() : ''
    });

    eventBus.emit('show:updated', { showId: show._id, show });

    return sendSuccess(res, 201, 'Show created successfully.', { show });
  } catch (error) {
    next(error);
  }
};

const updateShow = async (req, res, next) => {
  try {
    const show = await Show.findById(req.params.id);

    if (!show) {
      return sendError(res, 404, 'Show not found.');
    }

    const {
      title,
      description,
      category,
      venue,
      city,
      showTime,
      totalSeats,
      ticketPrice,
      status,
      posterUrl
    } = req.body;

    if (title !== undefined) show.title = title.trim();
    if (description !== undefined) show.description = description.trim();
    if (category !== undefined) show.category = category.toLowerCase().trim();
    if (venue !== undefined) show.venue = venue.trim();
    if (city !== undefined) show.city = city.trim().toLowerCase();
    if (showTime !== undefined) show.showTime = new Date(showTime);
    if (ticketPrice !== undefined) show.ticketPrice = Number(ticketPrice);
    if (status !== undefined) show.status = status;
    if (posterUrl !== undefined) show.posterUrl = posterUrl.trim();

    if (totalSeats !== undefined) {
      const parsedTotal = Number(totalSeats);
      const bookedCount = show.bookedSeatNumbers.length;
      if (parsedTotal < bookedCount) {
        return sendError(
          res,
          400,
          `Cannot reduce total seats below already booked count (${bookedCount}).`
        );
      }
      show.totalSeats = parsedTotal;
      show.availableSeats = parsedTotal - bookedCount;
    }

    await show.save();

    eventBus.emit('show:updated', { showId: show._id, show });

    return sendSuccess(res, 200, 'Show updated successfully.', { show });
  } catch (error) {
    next(error);
  }
};

const deleteShow = async (req, res, next) => {
  try {
    const show = await Show.findById(req.params.id);

    if (!show) {
      return sendError(res, 404, 'Show not found.');
    }

    const activeBookingsCount = await Booking.countDocuments({
      show: show._id,
      status: 'confirmed'
    });

    if (activeBookingsCount > 0) {
      return sendError(
        res,
        400,
        `Cannot delete show with ${activeBookingsCount} active booking(s). Cancel bookings first or set show status to cancelled.`
      );
    }

    await Show.findByIdAndDelete(show._id);

    eventBus.emit('show:updated', { showId: show._id, deleted: true });

    return sendSuccess(res, 200, 'Show deleted successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getShows,
  getShowById,
  createShow,
  updateShow,
  deleteShow
};
