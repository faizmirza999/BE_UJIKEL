'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface) => {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await queryInterface.bulkInsert('users', [
      {
        nama: 'Admin Toko',
        email: 'admin@sparepart.com',
        password: hashedPassword,
        noTelp: '081234567890',
        alamat: 'Jl. Bengkel Raya No. 1, Jakarta',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        nama: 'Budi Santoso',
        email: 'budi@gmail.com',
        password: await bcrypt.hash('user123', 10),
        noTelp: '082345678901',
        alamat: 'Jl. Melati No. 5, Bandung',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('users', {
      email: ['admin@sparepart.com', 'budi@gmail.com'],
    });
  },
};
