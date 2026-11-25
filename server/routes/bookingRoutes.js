const express = require('express');
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking
} = require('../controllers/bookingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const {
  validateBooking,
  validateObjectId
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/', protect, validateBooking, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/', protect, authorizeRoles('admin'), getAllBookings);
router.get('/:id', protect, validateObjectId('id'), getBookingById);
router.patch('/:id/cancel', protect, validateObjectId('id'), cancelBooking);

module.exports = router;
