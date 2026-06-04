'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('spareparts', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      kode: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },
      nama: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      deskripsi: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      kategori: {
        type: Sequelize.ENUM(
          'mesin',
          'kelistrikan',
          'bodi',
          'suspensi',
          'rem',
          'velg',
          'transmisi',
          'lainnya'
        ),
        defaultValue: 'lainnya',
        allowNull: false,
      },
      merkMotor: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      harga: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      stok: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      satuan: {
        type: Sequelize.STRING(20),
        defaultValue: 'pcs',
      },
      gambar: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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
    await queryInterface.dropTable('spareparts');
  },
};
