const mongoose = require('mongoose');
const config = require('./env');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.MONGO_URI);
    return conn;
  } catch (error) {
    process.exit(1);
  }
};

module.exports = connectDB;
