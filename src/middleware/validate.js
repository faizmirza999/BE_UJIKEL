/**
 * Middleware: validasi request body sederhana
 * Cek apakah field yang dibutuhkan ada dan tidak kosong
 */
const validateFields = (requiredFields) => {
  return (req, res, next) => {
    const errors = [];

    requiredFields.forEach((field) => {
      if (
        req.body[field] === undefined ||
        req.body[field] === null ||
        req.body[field] === ''
      ) {
        errors.push(`Field '${field}' wajib diisi`);
      }
    });

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validasi gagal',
        errors,
      });
    }

    next();
  };
};

module.exports = { validateFields };
