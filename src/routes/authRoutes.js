const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

// GET /api/auth/me  (butuh login)
router.get('/me', authenticate, getMe);

// PUT /api/auth/profile  (butuh login)
router.put('/profile', authenticate, updateProfile);

module.exports = router;
