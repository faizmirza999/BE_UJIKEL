const express = require('express');
const router = express.Router();
const {
  createBooking,
  getAllBookings,
  getBookingById,
  updateStatusBooking,
  cancelBooking,
} = require('../controllers/bookingController');
const { authenticate, isAdmin } = require('../middleware/auth');

// POST /api/bookings  - user membuat booking baru
router.post('/', authenticate, createBooking);

// GET /api/bookings  - user: booking milik sendiri | admin: semua booking
router.get('/', authenticate, getAllBookings);

// GET /api/bookings/:id  - detail satu booking
router.get('/:id', authenticate, getBookingById);

// PATCH /api/bookings/:id/status  - admin mengubah status
router.patch('/:id/status', authenticate, isAdmin, updateStatusBooking);

// PATCH /api/bookings/:id/cancel  - user membatalkan booking miliknya
router.patch('/:id/cancel', authenticate, cancelBooking);

module.exports = router;
