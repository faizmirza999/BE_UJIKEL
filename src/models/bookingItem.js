'use strict';

module.exports = (sequelize, DataTypes) => {
  const BookingItem = sequelize.define(
    'BookingItem',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      bookingId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      sparepartId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      jumlah: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: { args: [1], msg: 'Jumlah minimal 1' },
        },
      },
      hargaSatuan: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        comment: 'Harga pada saat booking (snapshot)',
      },
      subtotal: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false,
      },
    },
    {
      tableName: 'booking_items',
      timestamps: true,
    }
  );

  return BookingItem;
};
