'use strict';

module.exports = (sequelize, DataTypes) => {
  const Sparepart = sequelize.define(
    'Sparepart',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      kode: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: { msg: 'Kode sparepart sudah ada' },
        validate: { notEmpty: { msg: 'Kode tidak boleh kosong' } },
      },
      nama: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: { notEmpty: { msg: 'Nama sparepart tidak boleh kosong' } },
      },
      deskripsi: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      kategori: {
        type: DataTypes.ENUM(
          'mesin',
          'kelistrikan',
          'bodi',
          'suspensi',
          'rem',
          'transmisi',
          'lainnya'
        ),
        defaultValue: 'lainnya',
        allowNull: false,
      },
      merkMotor: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'Merk motor yang kompatibel, e.g. Honda, Yamaha',
      },
      harga: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
          min: { args: [0], msg: 'Harga tidak boleh negatif' },
        },
      },
      stok: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: { args: [0], msg: 'Stok tidak boleh negatif' },
        },
      },
      satuan: {
        type: DataTypes.STRING(20),
        defaultValue: 'pcs',
      },
      gambar: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: 'spareparts',
      timestamps: true,
    }
  );

  return Sparepart;
};
