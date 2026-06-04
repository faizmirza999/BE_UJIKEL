'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Tambah value 'Velg' (huruf kapital) ke ENUM kategori
    // Supaya input "Velg" tidak ditolak oleh MySQL ENUM.
    await queryInterface.sequelize.query(`
      ALTER TABLE spareparts
      MODIFY kategori ENUM('mesin','kelistrikan','bodi','suspensi','rem','velg','transmisi','lainnya')
      NOT NULL DEFAULT 'lainnya';
    `);
  },

  down: async (queryInterface, Sequelize) => {
    // Hapus value 'Velg' kembali
    await queryInterface.sequelize.query(`
      ALTER TABLE spareparts
      MODIFY kategori ENUM('mesin','kelistrikan','bodi','suspensi','rem','velg','transmisi','lainnya')
      NOT NULL DEFAULT 'lainnya';
    `);
  }
};

