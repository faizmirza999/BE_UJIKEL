const { Booking, BookingItem, Sparepart, User, sequelize } = require('../models');

/**
 * Generate nomor booking unik
 * Format: BK-YYYYMMDD-XXXX
 */
const generateNomorBooking = async () => {
  const now = new Date();
  const dateStr =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');

  const count = await Booking.count({
    where: sequelize.where(
      sequelize.fn('DATE', sequelize.col('createdAt')),
      sequelize.fn('CURDATE')
    ),
  });

  const seq = String(count + 1).padStart(4, '0');
  return `BK-${dateStr}-${seq}`;
};

/**
 * POST /api/bookings
 * User membuat booking baru
 * Body: { tanggalAmbil, catatan, items: [{sparepartId, jumlah}] }
 */
const createBooking = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { tanggalAmbil, catatan, items } = req.body;

    // Validasi input dasar 
    if (!items || !Array.isArray(items) || items.length === 0) {
      await t.rollback(); 
      return res.status(400).json({ success: false, message: 'Items booking tidak boleh kosong.' });
    }

    if (!tanggalAmbil) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Tanggal ambil wajib diisi.' });
    }

    // Validasi tanggal ambil >= hari ini
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ambilDate = new Date(tanggalAmbil);
    if (ambilDate < today) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Tanggal ambil tidak boleh di masa lalu.' });
    }

    let totalHarga = 0;
    const bookingItemsData = [];

    // Validasi setiap item & cek stok
    for (const item of items) {
      if (!item.sparepartId || !item.jumlah || item.jumlah < 1) {
        await t.rollback();
        return res.status(400).json({ success: false, message: 'Data item tidak valid.' });
      }

      const sparepart = await Sparepart.findOne({
        where: { id: item.sparepartId, isActive: true },
        transaction: t,
        lock: t.LOCK.UPDATE, // pessimistic lock untuk cegah race condition
      });

      if (!sparepart) {
        await t.rollback();
        return res.status(404).json({
          success: false,
          message: `Sparepart dengan ID ${item.sparepartId} tidak ditemukan atau tidak aktif.`,
        });
      }

      if (sparepart.stok < item.jumlah) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `Stok ${sparepart.nama} tidak mencukupi. Stok tersedia: ${sparepart.stok}`,
        });
      }

      const subtotal = parseFloat(sparepart.harga) * item.jumlah;
      totalHarga += subtotal;

      bookingItemsData.push({
        sparepartId: sparepart.id,
        jumlah: item.jumlah,
        hargaSatuan: sparepart.harga,
        subtotal,
      });

      // Kurangi stok (reserved)
      await sparepart.decrement('stok', { by: item.jumlah, transaction: t });
    }

    const nomorBooking = await generateNomorBooking();

    const booking = await Booking.create(
      {
        nomorBooking,
        userId: req.user.id,
        tanggalBooking: new Date(),
        tanggalAmbil,
        status: 'menunggu',
        totalHarga,
        catatan,
      },
      { transaction: t }
    );

    // Buat booking items
    const itemsWithBookingId = bookingItemsData.map((item) => ({
      ...item,
      bookingId: booking.id,
    }));
    await BookingItem.bulkCreate(itemsWithBookingId, { transaction: t });

    await t.commit();

    // Ambil data lengkap
    const result = await Booking.findByPk(booking.id, {
      include: [
        {
          model: BookingItem,
          as: 'items',
          include: [{ model: Sparepart, as: 'sparepart', attributes: ['id', 'kode', 'nama', 'satuan'] }],
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: 'Booking berhasil dibuat. Menunggu konfirmasi admin.',
      data: result,
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/bookings
 * - User: lihat booking milik sendiri
 * - Admin: lihat semua booking (dengan filter status)
 */
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, userId } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    if (req.user.role === 'user') {
      where.userId = req.user.id;
    } else {
      // Admin bisa filter per user
      if (userId) where.userId = userId;
    }

    if (status) where.status = status;

    const { count, rows } = await Booking.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        { model: User, as: 'user', attributes: ['id', 'nama', 'email', 'noTelp'] },
        {
          model: BookingItem,
          as: 'items',
          include: [{ model: Sparepart, as: 'sparepart', attributes: ['id', 'kode', 'nama', 'satuan'] }],
        },
      ],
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
 * GET /api/bookings/:id
 * Ambil detail satu booking
 */
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'nama', 'email', 'noTelp', 'alamat'] },
        {
          model: BookingItem,
          as: 'items',
          include: [{ model: Sparepart, as: 'sparepart' }],
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking tidak ditemukan.' });
    }

    // User hanya bisa lihat booking miliknya
    if (req.user.role === 'user' && booking.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PATCH /api/bookings/:id/status  [ADMIN]
 * Admin mengubah status booking
 * Body: { status, catatanAdmin }
 */
const updateStatusBooking = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { status, catatanAdmin } = req.body;

    const validStatus = ['dikonfirmasi', 'siap_diambil', 'selesai', 'dibatalkan'];
    if (!validStatus.includes(status)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: `Status tidak valid. Pilihan: ${validStatus.join(', ')}`,
      });
    }

    const booking = await Booking.findByPk(req.params.id, { transaction: t });
    if (!booking) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Booking tidak ditemukan.' });
    }

    // Cek alur status yang diizinkan
    const allowedTransitions = {
      menunggu: ['dikonfirmasi', 'dibatalkan'],
      dikonfirmasi: ['siap_diambil', 'dibatalkan'],
      siap_diambil: ['selesai', 'dibatalkan'],
      selesai: [],
      dibatalkan: [],
    };

    if (!allowedTransitions[booking.status].includes(status)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: `Status tidak dapat diubah dari '${booking.status}' ke '${status}'.`,
      });
    }

    // Jika dibatalkan, kembalikan stok
    if (status === 'dibatalkan') {
      const items = await BookingItem.findAll({ where: { bookingId: booking.id }, transaction: t });
      for (const item of items) {
        await Sparepart.increment('stok', {
          by: item.jumlah,
          where: { id: item.sparepartId },
          transaction: t,
        });
      }
    }

    await booking.update({ status, catatanAdmin }, { transaction: t });
    await t.commit();

    return res.status(200).json({
      success: true,
      message: `Status booking berhasil diubah menjadi '${status}'.`,
      data: booking,
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PATCH /api/bookings/:id/cancel
 * User membatalkan booking miliknya sendiri (hanya jika masih 'menunggu')
 */
const cancelBooking = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const booking = await Booking.findByPk(req.params.id, { transaction: t });

    if (!booking) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Booking tidak ditemukan.' });
    }

    if (booking.userId !== req.user.id) {
      await t.rollback();
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    if (booking.status !== 'menunggu') {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Booking hanya bisa dibatalkan saat status masih "menunggu".',
      });
    }

    // Kembalikan stok
    const items = await BookingItem.findAll({ where: { bookingId: booking.id }, transaction: t });
    for (const item of items) {
      await Sparepart.increment('stok', {
        by: item.jumlah,
        where: { id: item.sparepartId },
        transaction: t,
      });
    }

    await booking.update({ status: 'dibatalkan', catatanAdmin: 'Dibatalkan oleh user' }, { transaction: t });
    await t.commit();

    return res.status(200).json({
      success: true,
      message: 'Booking berhasil dibatalkan.',
      data: booking,
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  updateStatusBooking,
  cancelBooking,
};
