const express = require('express');
const multer = require('multer');
const fs = require('fs');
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

const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${timestamp}-${safeName}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(null, false);
    } else {
      cb(null, true);
    }
  },
});

// GET /api/spareparts  - public (semua bisa lihat)
router.get('/', authenticate, getAllSpareparts);

// GET /api/spareparts/:id  - public
router.get('/:id', authenticate, getSparepartById);

// POST /api/spareparts  - admin only
router.post('/', authenticate, isAdmin, upload.single('gambar'), createSparepart);

// PUT /api/spareparts/:id  - admin only
router.put('/:id', authenticate, isAdmin, updateSparepart);

// DELETE /api/spareparts/:id  - admin only
router.delete('/:id', authenticate, isAdmin, deleteSparepart);

// PATCH /api/spareparts/:id/stok  - admin only
router.patch('/:id/stok', authenticate, isAdmin, updateStok);

module.exports = router;
