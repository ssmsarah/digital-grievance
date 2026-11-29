const User = require('../models/User');
const { asyncHandler, escapeRegex } = require('../utils/helpers');

/** Build an availability checker: GET /api/check/<field>?value=xyz  ->  { available: true|false } */
const checker = (field, normalize = (v) => v) =>
  asyncHandler(async (req, res) => {
    const value = normalize(String(req.query.value || '').trim());
    if (!value) return res.json({ success: true, available: false, message: 'Value required' });
    const exists = await User.exists({ [field]: value });
    res.json({ success: true, available: !exists });
  });

exports.username = checker('username', (v) => v.toLowerCase());
exports.email = checker('email', (v) => v.toLowerCase());
exports.phone = checker('phoneNumber');
exports._escape = escapeRegex; // (kept for future fuzzy checks)
