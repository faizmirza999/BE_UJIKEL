const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const sparepartRoutes = require('./sparepartRoutes');
const bookingRoutes = require('./bookingRoutes');
const userRoutes = require('./userRoutes');

router.use('/auth', authRoutes);
router.use('/spareparts', sparepartRoutes);
router.use('/bookings', bookingRoutes);
router.use('/users', userRoutes);

module.exports = router;
