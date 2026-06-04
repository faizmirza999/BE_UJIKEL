const express = require('express');
const router = express.Router();
const {
  getAllSpareparts,
  getSparepartById,
  createSparepart,
  updateSparepart,
  deleteSparepart,
  updateStok,
} = require('../controllers/sparepartController');
const { authenticate, isAdmin } = require('../middleware/auth');

// GET /api/spareparts  - public (semua bisa lihat)
router.get('/', authenticate, getAllSpareparts);

// GET /api/spareparts/:id  - public
router.get('/:id', authenticate, getSparepartById);

// POST /api/spareparts  - admin only
router.post('/', authenticate, isAdmin, createSparepart);

// PUT /api/spareparts/:id  - admin only
router.put('/:id', authenticate, isAdmin, updateSparepart);

// DELETE /api/spareparts/:id  - admin only
router.delete('/:id', authenticate, isAdmin, deleteSparepart);

// PATCH /api/spareparts/:id/stok  - admin only
router.patch('/:id/stok', authenticate, isAdmin, updateStok);

module.exports = router;
