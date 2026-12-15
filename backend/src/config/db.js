const mongoose = require('mongoose');
const config = require('./env');

async function connectDB(uri = config.mongoUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env and set it.');
  }
  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = connectDB;
