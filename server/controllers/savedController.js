const Notice = require('../models/Notice');
const JobListing = require('../models/JobListing');
const { SavedNotice, SavedJobListing } = require('../models/SavedItems');
const { ApiError, asyncHandler, getPagination, paginated } = require('../utils/helpers');

/** Build list/save/unsave handlers for one kind of saved item. */
const make = (SavedModel, ItemModel, field, label) => ({
  list: asyncHandler(async (req, res) => {
    const p = getPagination(req);
    const [rows, total] = await Promise.all([
      SavedModel.find({ user: req.user._id }).sort('-createdAt').skip(p.skip).limit(p.limit).populate(field),
      SavedModel.countDocuments({ user: req.user._id }),
    ]);
    // Hide deleted items, and closed job listings that citizens are not allowed to open.
    const visible = rows.filter((r) => r[field] && (req.user.userType === 'Staff' || r[field].isActive !== false));
    res.json(paginated(visible.map((r) => ({ savedAt: r.createdAt, [field]: r[field] })), total, p));
  }),
  save: asyncHandler(async (req, res) => {
    if (!(await ItemModel.exists({ _id: req.params.id }))) throw new ApiError(404, `${label} not found`);
    await SavedModel.updateOne({ user: req.user._id, [field]: req.params.id }, {}, { upsert: true }); // idempotent
    res.status(201).json({ success: true, message: `${label} saved` });
  }),
  unsave: asyncHandler(async (req, res) => {
    await SavedModel.deleteOne({ user: req.user._id, [field]: req.params.id });
    res.json({ success: true, message: `${label} removed from saved` });
  }),
});

exports.notices = make(SavedNotice, Notice, 'notice', 'Notice');
exports.jobs = make(SavedJobListing, JobListing, 'job', 'Job');
