'use strict';
const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
  }
);

// Import models
const User = require('./user')(sequelize, DataTypes);
const Sparepart = require('./sparepart')(sequelize, DataTypes);
const Booking = require('./booking')(sequelize, DataTypes);
const BookingItem = require('./bookingItem')(sequelize, DataTypes);

// Associations
// User has many Bookings
User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Booking has many BookingItems
Booking.hasMany(BookingItem, { foreignKey: 'bookingId', as: 'items' });
BookingItem.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

// Sparepart has many BookingItems
Sparepart.hasMany(BookingItem, { foreignKey: 'sparepartId', as: 'bookingItems' });
BookingItem.belongsTo(Sparepart, { foreignKey: 'sparepartId', as: 'sparepart' });

const db = {
  sequelize,
  Sequelize,
  User,
  Sparepart,
  Booking,
  BookingItem,
};

module.exports = db;
