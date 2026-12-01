const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../utils/helpers');
const { COOKIE_NAME } = require('../utils/token');

/** JWT from the cookie or "Authorization: Bearer". */
const readToken = (req) => {
  const header = req.headers.authorization;
  return req.cookies?.[COOKIE_NAME] || (header?.startsWith('Bearer ') ? header.slice(7) : undefined);
};

/** True when the token was issued before the user's last password change. */
const isStale = (user, payload) => Boolean(user.passwordChangedAt) && payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000);

/** Requires a valid JWT. Sets req.user. */
const protect = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw new ApiError(401, 'Not authenticated');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, 'User no longer exists');
  if (isStale(user, payload)) throw new ApiError(401, 'Your password was changed. Please log in again.');
  if (!user.isActive) throw new ApiError(403, 'Account is deactivated');
  req.user = user;
  next();
});

/** Like protect, but anonymous visitors pass through (req.user stays unset). */
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id);
      if (user?.isActive && !isStale(user, payload)) req.user = user;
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
