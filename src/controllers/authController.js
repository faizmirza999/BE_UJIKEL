const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * Generate JWT token
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * POST /api/auth/register
 * Registrasi user baru
 */
const register = async (req, res) => {
  try {
    const { nama, email, password, noTelp, alamat } = req.body;

    // Cek email sudah dipakai
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar.' });
    }

    const user = await User.create({ nama, email, password, noTelp, alamat, role: 'user' });
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil.',
      data: { user, token },
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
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
 * POST /api/auth/login
 * Login user atau admin
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email dan password wajib diisi.' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email atau password salah.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email atau password salah.' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login berhasil.',
      data: { user, token },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/auth/me
 * Ambil data user yang sedang login
 */
const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/auth/profile
 * Update profil user yang sedang login
 */
const updateProfile = async (req, res) => {
  try {
    const { nama, noTelp, alamat, password } = req.body;
    const user = req.user;

    if (nama) user.nama = nama;
    if (noTelp) user.noTelp = noTelp;
    if (alamat) user.alamat = alamat;
    if (password) user.password = password; // hook will hash it

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, login, getMe, updateProfile };
