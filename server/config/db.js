const mongoose = require('mongoose');

// Some ISP/router DNS servers refuse SRV lookups needed by mongodb+srv:// URIs.
require('dns').setServers(['8.8.8.8', '1.1.1.1']);

/** Connect to MongoDB using MONGO_URI from .env */
module.exports = async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
};
