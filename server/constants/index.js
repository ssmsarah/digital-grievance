/**
 * Shared constants: enums + Tailwind colour maps for pill badges.
 * A mirror of this file lives in client/src/constants (keep them in sync).
 */
const pill = (c) => `bg-${c}-100 text-${c}-800`;

const COLORS = ['blue', 'green', 'sky', 'indigo', 'amber', 'cyan', 'yellow', 'rose', 'emerald', 'lime',
  'orange', 'red', 'teal', 'violet', 'fuchsia', 'pink', 'stone', 'slate', 'gray'];

const GRIEVANCE_CATEGORIES = [
  'administrative_services', 'citizenship_passport', 'ward_office_services', 'municipality_services',
  'roads_infrastructure', 'drinking_water', 'electricity', 'health_services', 'education', 'agriculture',
  'land_revenue_survey', 'police_services', 'transport_management', 'social_security', 'environment',
  'corruption_misconduct', 'online_services', 'disaster_relief', 'other',
];

const NOTICE_CATEGORIES = [
  'general', 'public_announcement', 'emergency_alert', 'government_circular', 'tender_procurement',
  'vacancy_job', 'examination_notice', 'meeting_notice', 'holiday_notice', 'policy_regulation',
  'citizen_services', 'health_advisory', 'press_release', 'other',
];

// Too sensitive to ever show on the public community board.
const PRIVATE_CATEGORIES = ['corruption_misconduct', 'police_services'];
const PUBLIC_STATUSES = ['None', 'Requested', 'Approved', 'Declined'];

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Pending', 'In Review', 'Resolved', 'Rejected'];
const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
const USER_TYPES = ['Citizen', 'Staff'];
const NOTIFICATION_TYPES = ['grievance', 'job', 'notice'];

const label = (slug) => slug.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());

const GRIEVANCE_CATEGORY_COLORS = Object.fromEntries(
  GRIEVANCE_CATEGORIES.map((c, i) => [c, pill(COLORS[i % COLORS.length])])
);
const NOTICE_CATEGORY_COLORS = Object.fromEntries(
  NOTICE_CATEGORIES.map((c, i) => [c, pill(COLORS[i % COLORS.length])])
);
const PRIORITY_COLORS = {
  Low: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  High: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800',
};
const STATUS_COLORS = {
  Pending: 'bg-yellow-100 text-yellow-800',
  'In Review': 'bg-blue-100 text-blue-800',
  Resolved: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
};

module.exports = {
  GRIEVANCE_CATEGORIES, NOTICE_CATEGORIES, PRIVATE_CATEGORIES, PUBLIC_STATUSES, PRIORITIES, STATUSES, GENDERS, USER_TYPES,
  NOTIFICATION_TYPES, GRIEVANCE_CATEGORY_COLORS, NOTICE_CATEGORY_COLORS, PRIORITY_COLORS,
  STATUS_COLORS, label,
};
