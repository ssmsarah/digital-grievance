const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../utils/helpers');
const { COOKIE_NAME } = require('../utils/token');

/** Requires a valid JWT (cookie or "Authorization: Bearer"). Sets req.user. */
const protect = asyncHandler(async (req, _res, next) => {
  let token = req.cookies?.[COOKIE_NAME];
  const header = req.headers.authorization;
  if (!token && header?.startsWith('Bearer ')) token = header.slice(7);
  if (!token) throw new ApiError(401, 'Not authenticated');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, 'User no longer exists');
  if (!user.isActive) throw new ApiError(403, 'Account is deactivated');
  req.user = user;
  next();
});

/** Like protect, but anonymous visitors pass through (req.user stays unset). */
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    try {
      const user = await User.findById(jwt.verify(token, process.env.JWT_SECRET).id);
      if (user?.isActive) req.user = user;
    } catch { /* invalid token = treat as anonymous */ }
  }
  next();
});

/** Must run after protect. Only Staff may continue. */
const staffRequired = (req, _res, next) => {
  if (req.user?.userType !== 'Staff') return next(new ApiError(403, 'Admin access required'));
  next();
};

module.exports = { protect, optionalAuth, staffRequired };
