const mongoose = require('mongoose');

// Some ISP/router DNS servers refuse SRV lookups needed by mongodb+srv:// URIs.
// (Not needed on Vercel, whose network resolves them fine.)
if (!process.env.VERCEL) require('dns').setServers(['8.8.8.8', '1.1.1.1']);

let pending;
/**
 * Connect once and reuse the connection. Serverless instances handle many requests,
 * so every request awaits this instead of opening a new connection. Throws on failure.
 */
const connectOnce = () => {
  if (!pending) {
    pending = mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
      .catch((err) => { pending = undefined; throw err; }); // let the next request retry
  }
  return pending;
};

/** Connect using MONGO_URI from .env; exits the process on failure (used by server.js). */
module.exports = async function connectDB() {
  try {
    const conn = await connectOnce();
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
};
module.exports.connectOnce = connectOnce;
