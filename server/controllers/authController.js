const User = require('../models/User');
const NotificationPreference = require('../models/NotificationPreference');
const { ApiError, asyncHandler } = require('../utils/helpers');
const { sendToken, COOKIE_NAME } = require('../utils/token');

/** POST /api/auth/signup - always creates a Citizen (userType can't be chosen by the client). */
exports.signup = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, username, password, phoneNumber, dob, gender, address, municipality } = req.body;

  const user = new User({
    firstName, lastName, email, username: username || undefined,
    phoneNumber, dob: dob || undefined, gender: gender || undefined, address, municipality,
    userType: 'Citizen',
  });
  await user.setPassword(password);
  await user.save(); // duplicate email/username -> 409 via error handler
  await NotificationPreference.create({ user: user._id });

  const token = sendToken(res, user);
  res.status(201).json({ success: true, message: 'Account created', token, user });
});

/** Shared login logic. requireStaff=true for the admin login. */
const doLogin = (requireStaff) =>
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    // Same message for unknown user / wrong password so accounts can't be enumerated
    if (!user || !(await user.checkPassword(password))) throw new ApiError(401, 'Invalid email or password');
    if (!user.isActive) throw new ApiError(403, 'Account is deactivated');
    if (requireStaff && user.userType !== 'Staff') throw new ApiError(403, 'Admin access required');
    if (!requireStaff && user.userType === 'Staff') throw new ApiError(403, 'Admins must use the admin login');

    user.lastLogin = new Date();
    await user.save();
    const token = sendToken(res, user);
    res.json({ success: true, message: 'Logged in', token, user });
  });

exports.login = doLogin(false);
exports.adminLogin = doLogin(true);

/** POST /api/auth/logout */
exports.logout = (_req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ success: true, message: 'Logged out' });
};

/** GET /api/auth/me */
exports.me = (req, res) => res.json({ success: true, user: req.user });

/** PATCH /api/auth/me - edit own profile. Email, username and role are deliberately not editable here. */
exports.updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  ['firstName', 'lastName', 'phoneNumber', 'address', 'municipality', 'gender'].forEach((k) => {
    if (req.body[k] !== undefined) user[k] = req.body[k] || undefined;
  });
  if (req.body.dob !== undefined) user.dob = req.body.dob || undefined;
  await user.save();
  res.json({ success: true, message: 'Profile updated', user });
});

/** POST /api/auth/change-password */
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await user.checkPassword(currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  await user.setPassword(newPassword);
  user.passwordChangedAt = new Date(); // signs out every other session
  await user.save();
  const token = sendToken(res, user); // keep this device signed in
  res.json({ success: true, message: 'Password changed', token });
});
