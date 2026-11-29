const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'token';

const signToken = (user) =>
  jwt.sign({ id: user._id, userType: user.userType }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

/** Sign a JWT, set it as an httpOnly cookie, and return it (clients may also use Bearer). */
const sendToken = (res, user) => {
  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return token;
};

module.exports = { COOKIE_NAME, signToken, sendToken };
