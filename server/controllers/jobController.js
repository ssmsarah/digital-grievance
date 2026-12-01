const JobListing = require('../models/JobListing');
const Notification = require('../models/Notification');
const { SavedJobListing } = require('../models/SavedItems');
const { ApiError, asyncHandler, getPagination, paginated, escapeRegex, startOfToday } = require('../utils/helpers');
const { removeUpload, uploadPath } = require('../utils/files');
const { notifyAllCitizens } = require('../utils/notify');

const FIELDS = ['jobTitle', 'department', 'departmentLocation', 'issueDate', 'deadline', 'jobDescription',
  'ageRequirement', 'jobRequirements', 'contactInformation', 'contactEmail'];
// These may be emptied again; a blank value for any other field is ignored.
const CLEARABLE = ['departmentLocation', 'ageRequirement', 'jobRequirements', 'contactInformation', 'contactEmail'];
const pick = (src) => Object.fromEntries(
  FIELDS.filter((k) => src[k] !== undefined && (src[k] !== '' || CLEARABLE.includes(k)))
    .map((k) => [k, src[k] === '' ? undefined : src[k]])
);

/** GET /api/jobs?status=Active|Expired|Closed&q=&department=  (citizens only ever see Active) */
exports.list = asyncHandler(async (req, res) => {
  const p = getPagination(req);
  const staff = req.user.userType === 'Staff';
  const status = staff ? req.query.status : 'Active';
  const filter = {};
  if (status === 'Active') Object.assign(filter, { isActive: true, deadline: { $gte: startOfToday() } });
  else if (status === 'Expired') Object.assign(filter, { isActive: true, deadline: { $lt: startOfToday() } });
  else if (status === 'Closed') filter.isActive = false;
  if (req.query.department) filter.department = new RegExp(escapeRegex(String(req.query.department).slice(0, 100)), 'i');
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 100)), 'i');
    filter.$or = [{ jobTitle: rx }, { department: rx }];
  }
  const [data, total] = await Promise.all([
    JobListing.find(filter).sort('deadline').skip(p.skip).limit(p.limit),
    JobListing.countDocuments(filter),
  ]);
  res.json(paginated(data, total, p));
});

/** GET /api/jobs/:id */
exports.getOne = asyncHandler(async (req, res) => {
  const job = await JobListing.findById(req.params.id);
  if (!job || (req.user.userType !== 'Staff' && !job.isActive)) throw new ApiError(404, 'Job not found');
  const isSaved = await SavedJobListing.exists({ user: req.user._id, job: job._id });
  res.json({ success: true, data: job, isSaved: !!isSaved });
});

/** POST /api/jobs  (staff, multipart: attachment1, attachment2) */
exports.create = asyncHandler(async (req, res) => {
  const job = await JobListing.create({
    ...pick(req.body),
    attachment1: uploadPath(req.files?.attachment1?.[0]),
    attachment2: uploadPath(req.files?.attachment2?.[0]),
    createdBy: req.user._id,
  });
  notifyAllCitizens('newJobListings', {
    type: 'job', title: 'New job listing', body: `${job.jobTitle} - ${job.department}`, url: `/jobs/${job._id}`, relatedJob: job._id,
  });
  res.status(201).json({ success: true, message: 'Job listing published', data: job });
});

/** PUT /api/jobs/:id  (staff). isActive=false closes the listing. */
exports.update = asyncHandler(async (req, res) => {
  const job = await JobListing.findById(req.params.id);
  const newFiles = ['attachment1', 'attachment2'].map((f) => [f, uploadPath(req.files?.[f]?.[0])]);
  if (!job) { newFiles.forEach(([, p]) => removeUpload(p)); throw new ApiError(404, 'Job not found'); }
  Object.assign(job, pick(req.body));
  if (req.body.isActive !== undefined) job.isActive = req.body.isActive === true || req.body.isActive === 'true';
  for (const [field, p] of newFiles) {
    if (p) { removeUpload(job[field]); job[field] = p; }
    else if (req.body[`remove_${field}`] === 'true') { removeUpload(job[field]); job[field] = undefined; }
  }
  await job.save();
  res.json({ success: true, message: 'Job listing updated', data: job });
});

/** DELETE /api/jobs/:id  (staff) */
exports.remove = asyncHandler(async (req, res) => {
  const job = await JobListing.findByIdAndDelete(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  removeUpload(job.attachment1);
  removeUpload(job.attachment2);
  await Promise.all([SavedJobListing.deleteMany({ job: job._id }), Notification.deleteMany({ relatedJob: job._id })]);
  res.json({ success: true, message: 'Job listing deleted' });
});
