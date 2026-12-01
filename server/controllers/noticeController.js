const Notice = require('../models/Notice');
const NoticeView = require('../models/NoticeView');
const Notification = require('../models/Notification');
const { SavedNotice } = require('../models/SavedItems');
const { ApiError, asyncHandler, getPagination, paginated, escapeRegex } = require('../utils/helpers');
const { removeUpload, uploadPath } = require('../utils/files');
const { notifyAllCitizens } = require('../utils/notify');

const FIELDS = ['title', 'description', 'category', 'issueDate'];
const pick = (src) => Object.fromEntries(FIELDS.filter((k) => src[k] !== undefined && src[k] !== '').map((k) => [k, src[k]]));

/** GET /api/notices?category=&q=&page=&limit= */
exports.list = asyncHandler(async (req, res) => {
  const p = getPagination(req);
  const filter = {};
  if (req.query.category) filter.category = String(req.query.category);
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 100)), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }
  const [data, total] = await Promise.all([
    Notice.find(filter).sort('-issueDate -createdAt').skip(p.skip).limit(p.limit),
    Notice.countDocuments(filter),
  ]);
  res.json(paginated(data, total, p));
});

/** GET /api/notices/:id  (records a view, reports whether the user saved it) */
exports.getOne = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);
  if (!notice) throw new ApiError(404, 'Notice not found');
  const [isSaved] = await Promise.all([
    SavedNotice.exists({ user: req.user._id, notice: notice._id }),
    // Admins opening a notice would distort the "most viewed" figures.
    req.user.userType !== 'Staff' && NoticeView.create({ user: req.user._id, notice: notice._id }),
  ]);
  res.json({ success: true, data: notice, isSaved: !!isSaved });
});

/** POST /api/notices  (staff, multipart; optional image) */
exports.create = asyncHandler(async (req, res) => {
  const notice = await Notice.create({ ...pick(req.body), image: uploadPath(req.file), createdBy: req.user._id });
  notifyAllCitizens('newNotices', {
    type: 'notice', title: 'New notice', body: notice.title, url: `/notices/${notice._id}`, relatedNotice: notice._id,
  }); // fire-and-forget
  res.status(201).json({ success: true, message: 'Notice published', data: notice });
});

/** PUT /api/notices/:id  (staff) */
exports.update = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);
  if (!notice) { removeUpload(uploadPath(req.file)); throw new ApiError(404, 'Notice not found'); }
  Object.assign(notice, pick(req.body));
  if (req.file) { removeUpload(notice.image); notice.image = uploadPath(req.file); }
  else if (req.body.removeImage === 'true') { removeUpload(notice.image); notice.image = undefined; }
  await notice.save();
  res.json({ success: true, message: 'Notice updated', data: notice });
});

/** DELETE /api/notices/:id  (staff) */
exports.remove = asyncHandler(async (req, res) => {
  const notice = await Notice.findByIdAndDelete(req.params.id);
  if (!notice) throw new ApiError(404, 'Notice not found');
  removeUpload(notice.image);
  await Promise.all([
    NoticeView.deleteMany({ notice: notice._id }),
    SavedNotice.deleteMany({ notice: notice._id }),
    Notification.deleteMany({ relatedNotice: notice._id }),
  ]);
  res.json({ success: true, message: 'Notice deleted' });
});

/** GET /api/notices/admin/top-viewed  (staff) */
exports.topViewed = asyncHandler(async (_req, res) => {
  const rows = await NoticeView.aggregate([
    { $group: { _id: '$notice', views: { $sum: 1 } } },
    { $sort: { views: -1 } },
    { $limit: 10 },
    { $lookup: { from: 'notices', localField: '_id', foreignField: '_id', as: 'notice' } },
    { $unwind: '$notice' },
    { $project: { views: 1, title: '$notice.title', category: '$notice.category' } },
  ]);
  res.json({ success: true, data: rows });
});
