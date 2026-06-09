'use strict';

module.exports = {
  up: async (queryInterface) => {
    // Langkah 1: Ubah ke VARCHAR dulu agar data lama tidak konflik
    await queryInterface.sequelize.query(`
      ALTER TABLE spareparts
      MODIFY kategori VARCHAR(50) NOT NULL DEFAULT 'honda';
    `);

    // Langkah 2: Update semua nilai lama ke nilai ENUM baru yang valid
    await queryInterface.sequelize.query(`
      UPDATE spareparts SET kategori = 'honda'
      WHERE kategori NOT IN ('vespa matic','honda','yamaha','ducati');
    `);

    // Langkah 3: Ubah ke ENUM baru
    await queryInterface.sequelize.query(`
      ALTER TABLE spareparts
      MODIFY kategori ENUM('vespa matic','honda','yamaha','ducati')
      NOT NULL DEFAULT 'honda';
    `);
  },

  down: async (queryInterface) => {
    await queryInterface.sequelize.query(`
      ALTER TABLE spareparts
      MODIFY kategori ENUM('mesin','kelistrikan','bodi','suspensi','rem','velg','transmisi','lainnya')
      NOT NULL DEFAULT 'lainnya';
    `);
  }
};
