const express = require('express');
const authRoutes = require('./authRoutes');
const showRoutes = require('./showRoutes');
const bookingRoutes = require('./bookingRoutes');
const healthRoutes = require('./healthRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/shows', showRoutes);
router.use('/bookings', bookingRoutes);
router.use('/health', healthRoutes);

module.exports = router;
