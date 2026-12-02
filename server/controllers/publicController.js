const Notice = require('../models/Notice');
const JobListing = require('../models/JobListing');
const Grievance = require('../models/Grievance');
const { asyncHandler, startOfToday } = require('../utils/helpers');

/** First `n` characters of a text, cut at a word boundary. */
const excerpt = (text = '', n = 140) => {
  const t = String(text).replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  return `${t.slice(0, n).replace(/\s+\S*$/, '')}…`;
};

/**
 * GET /api/public/home  (no login)
 * What a visitor may see before signing in: a short preview of the latest notices and open jobs,
 * plus overall totals. Full text, contact details and attachments stay behind login.
 */
exports.home = asyncHandler(async (_req, res) => {
  const openJobs = { isActive: true, deadline: { $gte: startOfToday() } };
  const [notices, jobs, noticeTotal, jobTotal, complaints, resolved] = await Promise.all([
    Notice.find().sort('-issueDate -createdAt').limit(4).select('title category issueDate description').lean(),
    JobListing.find(openJobs).sort('deadline').limit(4).select('jobTitle department departmentLocation deadline jobDescription').lean(),
    Notice.countDocuments(),
    JobListing.countDocuments(openJobs),
    Grievance.countDocuments(),
    Grievance.countDocuments({ status: 'Resolved' }),
  ]);

  res.set('Cache-Control', 'public, max-age=60'); // same for everyone, so it can be cached briefly
  res.json({
    success: true,
    notices: notices.map((n) => ({ _id: n._id, title: n.title, category: n.category, issueDate: n.issueDate, excerpt: excerpt(n.description) })),
    jobs: jobs.map((j) => ({
      _id: j._id, jobTitle: j.jobTitle, department: j.department, departmentLocation: j.departmentLocation,
      deadline: j.deadline, excerpt: excerpt(j.jobDescription),
    })),
    stats: { complaints, resolved, jobs: jobTotal, notices: noticeTotal },
  });
});
