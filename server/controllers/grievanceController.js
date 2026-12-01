const Grievance = require('../models/Grievance');
const History = require('../models/GrievanceStatusHistory');
const GrievanceSupport = require('../models/GrievanceSupport');
const Notification = require('../models/Notification');
const { removeUpload, uploadPath } = require('../utils/files');
const { ApiError, asyncHandler, getPagination, paginated, escapeRegex } = require('../utils/helpers');
const { notifyGrievance, notifySupporters } = require('../utils/notify');
const { PRIVATE_CATEGORIES, PUBLIC_STATUSES } = require('../constants');

const isStaff = (u) => u.userType === 'Staff';

/** Build a filter from ?status=&category=&priority=&q= (only whitelisted values reach Mongo). */
const buildFilter = (query, base = {}) => {
  const f = { ...base };
  if (query.status) f.status = String(query.status);
  if (query.category) f.category = String(query.category);
  if (query.priority) f.priority = String(query.priority);
  if (query.q) f.subject = new RegExp(escapeRegex(String(query.q).slice(0, 100)), 'i');
  return f;
};

/** POST /api/grievances  (multipart: category, subject, description, priority?, locationUrl?, attachment?) */
exports.create = asyncHandler(async (req, res) => {
  const { category, subject, description, priority, locationUrl } = req.body;
  const wantsPublic = req.body.makePublic === 'true' && !PRIVATE_CATEGORIES.includes(category);
  const grievance = await Grievance.create({
    user: req.user._id,
    publicStatus: wantsPublic ? 'Requested' : 'None',
    category,
    subject,
    description,
    priority: priority || undefined,
    locationUrl: locationUrl || undefined,
    attachment: uploadPath(req.file),
  });
  await History.create({ grievance: grievance._id, status: 'Pending', remarks: 'Grievance submitted', updatedBy: req.user._id });
  await notifyGrievance(req.user._id, grievance, 'Grievance submitted', `"${grievance.subject}" was received.`);
  res.status(201).json({ success: true, message: 'Grievance submitted', data: grievance });
});

/** GET /api/grievances  -> the signed-in user's own grievances */
exports.listMine = asyncHandler(async (req, res) => {
  const p = getPagination(req);
  const filter = buildFilter(req.query, { user: req.user._id });
  const [data, total] = await Promise.all([
    Grievance.find(filter).sort('-createdAt').skip(p.skip).limit(p.limit),
    Grievance.countDocuments(filter),
  ]);
  res.json(paginated(data, total, p));
});

/** GET /api/grievances/:id  -> owner or staff; includes status timeline */
exports.getOne = asyncHandler(async (req, res) => {
  const grievance = await Grievance.findById(req.params.id).populate('user', 'firstName lastName email phoneNumber');
  if (!grievance) throw new ApiError(404, 'Grievance not found');
  const ownerId = grievance.user._id || grievance.user;
  if (!isStaff(req.user) && String(ownerId) !== String(req.user._id)) throw new ApiError(404, 'Grievance not found');
  const history = await History.find({ grievance: grievance._id }).sort('updatedAt').populate('updatedBy', 'firstName lastName');
  res.json({ success: true, data: grievance, history });
});

/** GET /api/grievances/admin/all  (staff) */
exports.listAll = asyncHandler(async (req, res) => {
  const p = getPagination(req);
  const filter = buildFilter(req.query);
  if (req.query.spam === 'true') filter.isSpam = true;
  if (PUBLIC_STATUSES.includes(req.query.publicStatus)) filter.publicStatus = req.query.publicStatus;
  const sort = req.query.sort === 'supporters' ? '-supportCount -createdAt' : '-createdAt';
  const [data, total] = await Promise.all([
    Grievance.find(filter).sort(sort).skip(p.skip).limit(p.limit).populate('user', 'firstName lastName email'),
    Grievance.countDocuments(filter),
  ]);
  res.json(paginated(data, total, p));
});

/** GET /api/grievances/admin/stats  (staff) */
exports.stats = asyncHandler(async (_req, res) => {
  const [byStatus, byCategory, total] = await Promise.all([
    Grievance.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Grievance.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Grievance.countDocuments(),
  ]);
  res.json({ success: true, total, byStatus, byCategory });
});

/** PATCH /api/grievances/:id/status  (staff) body: { status, remarks?, priority? } */
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, remarks, priority } = req.body;
  const grievance = await Grievance.findById(req.params.id);
  if (!grievance) throw new ApiError(404, 'Grievance not found');

  const changed = grievance.status !== status;
  grievance.status = status;
  if (priority) grievance.priority = priority;
  if (remarks) grievance.resolutionNote = remarks;
  // Keep the original date when only a remark is added to a finished grievance.
  if (status === 'Resolved') { grievance.resolvedAt = grievance.resolvedAt || new Date(); grievance.rejectedAt = undefined; }
  if (status === 'Rejected') { grievance.rejectedAt = grievance.rejectedAt || new Date(); grievance.resolvedAt = undefined; }
  if (status === 'Pending' || status === 'In Review') { grievance.resolvedAt = undefined; grievance.rejectedAt = undefined; }
  await grievance.save();

  if (changed || remarks) {
    await History.create({ grievance: grievance._id, status, remarks, updatedBy: req.user._id });
    await notifyGrievance(grievance.user, grievance, `Grievance ${status}`, remarks || `Your grievance "${grievance.subject}" is now ${status}.`);
    if (changed) await notifySupporters(grievance, `Issue you support is now ${status}`, `"${grievance.subject}" is now ${status}.`);
  }
  res.json({ success: true, message: 'Status updated', data: grievance });
});

/** PATCH /api/grievances/:id/public  (admin) body: { decision: 'Approved' | 'Declined' } */
exports.decidePublic = asyncHandler(async (req, res) => {
  const grievance = await Grievance.findById(req.params.id);
  if (!grievance) throw new ApiError(404, 'Grievance not found');
  if (grievance.publicStatus === 'None') throw new ApiError(409, 'The citizen has not asked to make this public');
  if (req.body.decision === 'Approved' && PRIVATE_CATEGORIES.includes(grievance.category)) throw new ApiError(409, 'This category can never be made public');
  grievance.publicStatus = req.body.decision;
  await grievance.save();
  await notifyGrievance(grievance.user, grievance,
    req.body.decision === 'Approved' ? 'Grievance is now public' : 'Grievance not made public',
    req.body.decision === 'Approved'
      ? `"${grievance.subject}" is now on the community board so neighbours can support it.`
      : `"${grievance.subject}" was not approved for the community board. It stays private and is still being handled.`);
  res.json({ success: true, message: `Marked ${req.body.decision}`, data: grievance });
});

/** PATCH /api/grievances/:id  (multipart, all fields optional) -> owner edits only while still Pending */
exports.update = asyncHandler(async (req, res) => {
  const dropUpload = () => removeUpload(uploadPath(req.file));
  const grievance = await Grievance.findOne({ _id: req.params.id, user: req.user._id });
  if (!grievance) { dropUpload(); throw new ApiError(404, 'Grievance not found'); }
  if (grievance.status !== 'Pending') { dropUpload(); throw new ApiError(409, 'Only pending grievances can be edited'); }

  const fingerprint = () => [grievance.category, grievance.subject, grievance.description, grievance.locationUrl].join('|');
  const before = fingerprint();
  ['category', 'subject', 'description', 'priority'].forEach((k) => { if (req.body[k]) grievance[k] = req.body[k]; });
  if (req.body.locationUrl !== undefined) grievance.locationUrl = req.body.locationUrl || undefined;
  // Community board: any edit to the public content sends it back for approval; private categories never go public.
  const wantsPublic = req.body.makePublic === undefined ? ['Requested', 'Approved'].includes(grievance.publicStatus) : req.body.makePublic === 'true';
  if (!wantsPublic || PRIVATE_CATEGORIES.includes(grievance.category)) grievance.publicStatus = 'None';
  else if (['None', 'Declined'].includes(grievance.publicStatus) || before !== fingerprint()) grievance.publicStatus = 'Requested';
  if (req.file || req.body.removeAttachment === 'true') {
    removeUpload(grievance.attachment);
    grievance.attachment = uploadPath(req.file);
  }
  await grievance.save();
  await History.create({ grievance: grievance._id, status: 'Pending', remarks: 'Grievance edited by the citizen', updatedBy: req.user._id });
  res.json({ success: true, message: 'Grievance updated', data: grievance });
});

/** DELETE /api/grievances/:id  -> owner may withdraw only while still Pending */
exports.remove = asyncHandler(async (req, res) => {
  const grievance = await Grievance.findOne({ _id: req.params.id, user: req.user._id });
  if (!grievance) throw new ApiError(404, 'Grievance not found');
  if (grievance.status !== 'Pending') throw new ApiError(409, 'Only pending grievances can be withdrawn');
  await Promise.all([
    grievance.deleteOne(),
    History.deleteMany({ grievance: grievance._id }),
    GrievanceSupport.deleteMany({ grievance: grievance._id }),
    Notification.deleteMany({ relatedGrievance: grievance._id }),
  ]);
  removeUpload(grievance.attachment);
  res.json({ success: true, message: 'Grievance withdrawn' });
});
