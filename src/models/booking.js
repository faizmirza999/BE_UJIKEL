'use strict';

module.exports = (sequelize, DataTypes) => {
  const Booking = sequelize.define(
    'Booking',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      nomorBooking: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      tanggalBooking: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      tanggalAmbil: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
          isAfterOrEqualBooking(value) {
            if (value < this.tanggalBooking) {
              throw new Error(
                'Tanggal ambil tidak boleh sebelum tanggal booking'
              );
            }
          },
        },
      },
      status: {
        type: DataTypes.ENUM(
          'menunggu',    // User baru booking, menunggu konfirmasi admin
          'dikonfirmasi', // Admin sudah konfirmasi
          'siap_diambil', // Admin sudah menyiapkan barang
          'selesai',      // User sudah mengambil barang
          'dibatalkan'    // Booking dibatalkan
        ),
        defaultValue: 'menunggu',
        allowNull: false,
      },
      totalHarga: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0,
      },
      catatan: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Catatan dari user',
      },
      catatanAdmin: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Catatan/respon dari admin',
      },
    },
    {
      tableName: 'bookings',
      timestamps: true,
    }
  );

  return Booking;
};
