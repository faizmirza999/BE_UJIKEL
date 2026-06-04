'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('bookings', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      nomorBooking: {
        type: Sequelize.STRING(30),
        allowNull: false,
        unique: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      tanggalBooking: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      tanggalAmbil: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          'menunggu',
          'dikonfirmasi',
          'siap_diambil',
          'selesai',
          'dibatalkan'
        ),
        defaultValue: 'menunggu',
        allowNull: false,
      },
      totalHarga: {
        type: Sequelize.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0,
      },
      catatan: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      catatanAdmin: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('bookings');
  },
};
