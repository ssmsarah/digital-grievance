/**
 * Vercel entry point: every /api/* and /uploads/* request is routed here (see vercel.json).
 * It reuses the normal Express app, connecting to MongoDB once per warm instance.
 */
const { connectOnce } = require('../server/config/db');
const app = require('../server/app');

const fail = (res, message) => {
  res.statusCode = 500;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ success: false, message }));
};

module.exports = async (req, res) => {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    return fail(res, 'Server is not configured: set MONGO_URI and JWT_SECRET in the Vercel project settings.');
  }
  try {
    await connectOnce();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    return fail(res, 'Database unavailable');
  }
  return app(req, res);
};
