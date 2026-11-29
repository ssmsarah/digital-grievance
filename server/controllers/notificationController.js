const Notification = require('../models/Notification');
const NotificationPreference = require('../models/NotificationPreference');
const { ApiError, asyncHandler, getPagination, paginated } = require('../utils/helpers');

/** GET /api/notifications?unread=true&type=grievance|job|notice */
exports.list = asyncHandler(async (req, res) => {
  const p = getPagination(req, 20);
  const filter = { user: req.user._id };
  if (req.query.unread === 'true') filter.isRead = false;
  if (req.query.type) filter.type = String(req.query.type);
  const [data, total] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip(p.skip).limit(p.limit),
    Notification.countDocuments(filter),
  ]);
  res.json(paginated(data, total, p));
});

exports.unreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ user: req.user._id, isRead: false });
  res.json({ success: true, count });
});

exports.markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true }, { new: true });
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, data: n });
});

exports.markAllRead = asyncHandler(async (req, res) => {
  const r = await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true, updated: r.modifiedCount });
});

exports.remove = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, message: 'Notification deleted' });
});

const PREF_FIELDS = ['newNotices', 'grievanceUpdates', 'newJobListings'];

exports.getPreferences = asyncHandler(async (req, res) => {
  const pref = await NotificationPreference.findOneAndUpdate(
    { user: req.user._id }, { $setOnInsert: { user: req.user._id } }, { new: true, upsert: true }
  );
  res.json({ success: true, data: Object.fromEntries(PREF_FIELDS.map((f) => [f, pref[f]])) });
});

exports.updatePreferences = asyncHandler(async (req, res) => {
  const set = Object.fromEntries(PREF_FIELDS.filter((f) => typeof req.body[f] === 'boolean').map((f) => [f, req.body[f]]));
  const pref = await NotificationPreference.findOneAndUpdate(
    { user: req.user._id }, { $set: set, $setOnInsert: { user: req.user._id } }, { new: true, upsert: true }
  );
  res.json({ success: true, data: Object.fromEntries(PREF_FIELDS.map((f) => [f, pref[f]])) });
});
