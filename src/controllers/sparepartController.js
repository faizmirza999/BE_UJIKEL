const { Sparepart, Op } = require('../models');
const { Sequelize } = require('../models');


/**
 * GET /api/spareparts
 * Ambil semua sparepart (bisa filter, search, pagination)
 */
const getAllSpareparts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      kategori,
      merkMotor,
      isActive,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    // Filter pencarian
    if (search) {
      where[Sequelize.Op.or] = [
        { nama: { [Sequelize.Op.like]: `%${search}%` } },
        { kode: { [Sequelize.Op.like]: `%${search}%` } },
      ];
    }

    if (kategori) where.kategori = kategori;
    if (merkMotor) where.merkMotor = { [Sequelize.Op.like]: `%${merkMotor}%` };

    // User hanya lihat yang aktif
    if (req.user && req.user.role === 'user') {
      where.isActive = true;
    } else if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const { count, rows } = await Sparepart.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/spareparts/:id
 * Ambil detail satu sparepart
 */
const getSparepartById = async (req, res) => {
  try {
    const sparepart = await Sparepart.findByPk(req.params.id);

    if (!sparepart) {
      return res.status(404).json({ success: false, message: 'Sparepart tidak ditemukan.' });
    }

    return res.status(200).json({ success: true, data: sparepart });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/spareparts  [ADMIN]
 * Tambah sparepart baru
 */
const createSparepart = async (req, res) => {
  try {
    console.log('Content-Type:', req.headers['content-type']);
    console.log('isMultipart:', req.is('multipart/form-data'));
    console.log('BODY:', req.body);
    console.log('FILE:', req.file);
    console.log('FILES:', req.files);

    const body = req.body || {};
    const getValue = (...keys) => keys.reduce((value, key) => value ?? body[key], undefined);

    const kode = getValue('kode', 'Kode');
    const nama = getValue('nama', 'Nama');
    const deskripsi = getValue('deskripsi', 'Deskripsi');
    const kategori = getValue('kategori', 'Kategori');
    const merkMotor = getValue('merkMotor', 'MerkMotor', 'merkmotor', 'merk_motor');
    const harga = getValue('harga', 'Harga');
    const stok = getValue('stok', 'Stok');
    const satuan = getValue('satuan', 'Satuan');
    const gambar = req.file ? req.file.filename : getValue('gambar', 'Gambar');

    if (harga === undefined || harga === null || harga === '') {
      return res.status(400).json({
        success: false,
        message: 'Field harga wajib diisi',
      });
    }

    const sparepart = await Sparepart.create({
      kode,
      nama,
      deskripsi,
      kategori,
      merkMotor,
      harga,
      stok,
      satuan,
      gambar,
    });

    return res.status(201).json({
      success: true,
      message: 'Sparepart berhasil ditambahkan.',
      data: sparepart,
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Validasi gagal',
        errors: error.errors.map((e) => e.message),
      });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/spareparts/:id  [ADMIN]
 * Update sparepart
 */
const updateSparepart = async (req, res) => {
  try {
    const sparepart = await Sparepart.findByPk(req.params.id);
    if (!sparepart) {
      return res.status(404).json({ success: false, message: 'Sparepart tidak ditemukan.' });
    }

    const { kode, nama, deskripsi, kategori, merkMotor, harga, stok, satuan, gambar, isActive } = req.body;

    await sparepart.update({ kode, nama, deskripsi, kategori, merkMotor, harga, stok, satuan, gambar, isActive });

    return res.status(200).json({
      success: true,
      message: 'Sparepart berhasil diperbarui.',
      data: sparepart,
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Validasi gagal',
        errors: error.errors.map((e) => e.message),
      });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE /api/spareparts/:id  [ADMIN]
 * Hapus sparepart (soft delete - set isActive = false)
 */
const deleteSparepart = async (req, res) => {
  try {
    const sparepart = await Sparepart.findByPk(req.params.id);
    if (!sparepart) {
      return res.status(404).json({ success: false, message: 'Sparepart tidak ditemukan.' });
    }

    // Soft delete
    await sparepart.update({ isActive: false });

    return res.status(200).json({
      success: true,
      message: 'Sparepart berhasil dinonaktifkan.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PATCH /api/spareparts/:id/stok  [ADMIN]
 * Update stok saja
 */
const updateStok = async (req, res) => {
  try {
    const { stok } = req.body;
    if (stok === undefined || stok < 0) {
      return res.status(400).json({ success: false, message: 'Stok tidak valid.' });
    }

    const sparepart = await Sparepart.findByPk(req.params.id);
    if (!sparepart) {
      return res.status(404).json({ success: false, message: 'Sparepart tidak ditemukan.' });
    }

    await sparepart.update({ stok });

    return res.status(200).json({
      success: true,
      message: 'Stok berhasil diperbarui.',
      data: sparepart,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllSpareparts,
  getSparepartById,
  createSparepart,
  updateSparepart,
  deleteSparepart,
  updateStok,
};
