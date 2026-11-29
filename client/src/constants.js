// Mirrors server/constants (keep in sync). Class names are written out in full so Tailwind can detect them.
export const GRIEVANCE_CATEGORIES = [
  'administrative_services', 'citizenship_passport', 'ward_office_services', 'municipality_services',
  'roads_infrastructure', 'drinking_water', 'electricity', 'health_services', 'education', 'agriculture',
  'land_revenue_survey', 'police_services', 'transport_management', 'social_security', 'environment',
  'corruption_misconduct', 'online_services', 'disaster_relief', 'other',
];
export const NOTICE_CATEGORIES = [
  'general', 'public_announcement', 'emergency_alert', 'government_circular', 'tender_procurement',
  'vacancy_job', 'examination_notice', 'meeting_notice', 'holiday_notice', 'policy_regulation',
  'citizen_services', 'health_advisory', 'press_release', 'other',
];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Pending', 'In Review', 'Resolved', 'Rejected'];

export const label = (s = '') => s.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());

export const STATUS_COLORS = {
  Pending: 'bg-slate-100 text-slate-700',
  'In Review': 'bg-blue-100 text-blue-800',
  Resolved: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
  Active: 'bg-green-100 text-green-800',
  Expired: 'bg-slate-200 text-slate-700',
  Closed: 'bg-red-100 text-red-800',
};
export const PRIORITY_COLORS = {
  Low: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  High: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800',
};

// Soft pill colours for categories (full class names so Tailwind can see them).
const CATEGORY_PILLS = [
  'bg-sky-100 text-sky-800', 'bg-purple-100 text-purple-800', 'bg-teal-100 text-teal-800', 'bg-rose-100 text-rose-800',
  'bg-amber-100 text-amber-800', 'bg-indigo-100 text-indigo-800', 'bg-emerald-100 text-emerald-800', 'bg-orange-100 text-orange-800',
  'bg-cyan-100 text-cyan-800', 'bg-pink-100 text-pink-800',
];
export const categoryColor = (c) => CATEGORY_PILLS[Math.max(0, GRIEVANCE_CATEGORIES.indexOf(c)) % CATEGORY_PILLS.length];
/** Short, readable reference for a grievance, e.g. #A3F9C2 */
export const shortId = (id = '') => `#${id.slice(-6).toUpperCase()}`;

export const fmtDay = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '');
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString() : '');
export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

// Categories that can never go on the public community board (mirrors server/constants).
export const PRIVATE_CATEGORIES = ['corruption_misconduct', 'police_services'];
export const PUBLIC_STATUS = {
  None: null,
  Requested: ['Awaiting approval', 'bg-amber-100 text-amber-800'],
  Approved: ['Public', 'bg-green-100 text-green-800'],
  Declined: ['Not public', 'bg-slate-100 text-slate-600'],
};
