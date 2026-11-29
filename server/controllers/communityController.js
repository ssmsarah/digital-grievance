const Grievance = require('../models/Grievance');
const GrievanceSupport = require('../models/GrievanceSupport');
const { ApiError, asyncHandler, getPagination, paginated, escapeRegex } = require('../utils/helpers');
const { GRIEVANCE_CATEGORIES, STATUSES } = require('../constants');

const VISIBLE = { publicStatus: 'Approved', status: { $ne: 'Rejected' } };
const OPEN = ['Pending', 'In Review']; // supporting is only possible while the issue is still open

/** Round to 2 decimals (~1 km) so the public map never reveals an exact address. */
const coarse = (loc) => {
  const m = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/.exec(loc || '');
  return m ? { lat: Math.round(Number(m[1]) * 100) / 100, lng: Math.round(Number(m[2]) * 100) / 100 } : null;
};

/** What the public may see. No name, email, phone, photo or exact location. */
const shape = (g, me, supportedIds) => ({
  _id: g._id,
  subject: g.subject,
  description: g.description,
  category: g.category,
  status: g.status,
  supportCount: g.supportCount,
  createdAt: g.createdAt,
  area: coarse(g.locationUrl),
  isMine: me ? String(g.user) === String(me._id) : false,
  supported: supportedIds ? supportedIds.has(String(g._id)) : false,
  canSupport: OPEN.includes(g.status),
});

const supportedSet = async (user, ids) => (user
  ? new Set((await GrievanceSupport.find({ user: user._id, grievance: { $in: ids } }).distinct('grievance')).map(String))
  : null);

/** GET /api/community?q=&category=&status=&sort=supporters|recent&page=&limit=  (public) */
exports.list = asyncHandler(async (req, res) => {
  const p = getPagination(req, 9);
  const filter = { ...VISIBLE };
  if (GRIEVANCE_CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
  if (STATUSES.includes(req.query.status) && req.query.status !== 'Rejected') filter.status = req.query.status;
  if (req.query.q) filter.subject = new RegExp(escapeRegex(String(req.query.q).slice(0, 100)), 'i');
  const sort = req.query.sort === 'recent' ? '-createdAt' : '-supportCount -createdAt';
  const [rows, total] = await Promise.all([
    Grievance.find(filter).sort(sort).skip(p.skip).limit(p.limit).lean(),
    Grievance.countDocuments(filter),
  ]);
  const mine = await supportedSet(req.user, rows.map((r) => r._id));
  res.json(paginated(rows.map((r) => shape(r, req.user, mine)), total, p));
});

/** GET /api/community/map  (public) - lightweight points for the map */
exports.map = asyncHandler(async (_req, res) => {
  const rows = await Grievance.find({ ...VISIBLE, locationUrl: { $exists: true, $ne: '' } })
    .select('subject category status supportCount locationUrl').limit(500).lean();
  res.json({
    success: true,
    data: rows.map((g) => ({ _id: g._id, subject: g.subject, category: g.category, status: g.status, supportCount: g.supportCount, area: coarse(g.locationUrl) })).filter((g) => g.area),
  });
});

/** GET /api/community/:id  (public) */
exports.getOne = asyncHandler(async (req, res) => {
  const g = await Grievance.findOne({ _id: req.params.id, ...VISIBLE }).lean();
  if (!g) throw new ApiError(404, 'Issue not found');
  const mine = await supportedSet(req.user, [g._id]);
  res.json({ success: true, data: shape(g, req.user, mine) });
});

/** POST /api/community/:id/support  (login) - toggles "me too" */
exports.toggleSupport = asyncHandler(async (req, res) => {
  const g = await Grievance.findOne({ _id: req.params.id, ...VISIBLE });
  if (!g) throw new ApiError(404, 'Issue not found');
  if (String(g.user) === String(req.user._id)) throw new ApiError(400, 'This is your own grievance, so it already counts');

  const removed = await GrievanceSupport.findOneAndDelete({ grievance: g._id, user: req.user._id });
  let supported;
  if (removed) {
    supported = false;
    await Grievance.updateOne({ _id: g._id, supportCount: { $gt: 0 } }, { $inc: { supportCount: -1 } });
  } else {
    if (!OPEN.includes(g.status)) throw new ApiError(409, 'Support is closed because this issue is no longer open');
    try {
      await GrievanceSupport.create({ grievance: g._id, user: req.user._id });
      await Grievance.updateOne({ _id: g._id }, { $inc: { supportCount: 1 } });
    } catch (err) {
      if (err.code !== 11000) throw err; // a double-click race: already counted
    }
    supported = true;
  }
  const fresh = await Grievance.findById(g._id).select('supportCount');
  res.json({ success: true, supported, supportCount: fresh.supportCount });
});
