const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const { authenticate, isAdmin } = require('../middleware/auth');

// Semua route di sini admin only

// GET /api/users
router.get('/', authenticate, isAdmin, getAllUsers);

// GET /api/users/:id
router.get('/:id', authenticate, isAdmin, getUserById);

// PUT /api/users/:id
router.put('/:id', authenticate, isAdmin, updateUser);

// DELETE /api/users/:id
router.delete('/:id', authenticate, isAdmin, deleteUser);

module.exports = router;
