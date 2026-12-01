const Notification = require('../models/Notification');
const NotificationPreference = require('../models/NotificationPreference');
const User = require('../models/User');

/** Create a grievance notification unless the user opted out. Never throws. */
exports.notifyGrievance = async (userId, grievance, title, body) => {
  try {
    const pref = await NotificationPreference.findOne({ user: userId });
    if (pref && pref.grievanceUpdates === false) return;
    await Notification.create({
      user: userId,
      type: 'grievance',
      title,
      body,
      url: `/grievances/${grievance._id}`,
      relatedGrievance: grievance._id,
    });
  } catch (err) {
    console.error('notifyGrievance failed:', err.message);
  }
};

/**
 * Notify every active citizen who hasn't opted out of `prefField`
 * (users without a preference row default to opted in). Never throws.
 */
exports.notifyAllCitizens = async (prefField, doc) => {
  try {
    const optedOut = await NotificationPreference.find({ [prefField]: false }).distinct('user');
    const users = await User.find({ userType: 'Citizen', isActive: true, _id: { $nin: optedOut } }).distinct('_id');
    if (!users.length) return;
    await Notification.insertMany(users.map((user) => ({ user, ...doc })));
  } catch (err) {
    console.error('notifyAllCitizens failed:', err.message);
  }
};

/** Tell everyone who said "me too" about a grievance (except the owner). Never throws. */
exports.notifySupporters = async (grievance, title, body) => {
  // The text of a grievance that is no longer public must not reach other people.
  if (grievance.publicStatus !== 'Approved') return;
  // Rejected issues are hidden from the community board, so there is no page to link to.
  const url = grievance.status === 'Rejected' ? undefined : `/community/${grievance._id}`;
  try {
    const GrievanceSupport = require('../models/GrievanceSupport');
    const ids = (await GrievanceSupport.find({ grievance: grievance._id }).distinct('user'))
      .filter((u) => String(u) !== String(grievance.user));
    if (!ids.length) return;
    const optedOut = (await NotificationPreference.find({ user: { $in: ids }, grievanceUpdates: false }).distinct('user')).map(String);
    const docs = ids.filter((u) => !optedOut.includes(String(u))).map((user) => ({
      user, type: 'grievance', title, body, url, relatedGrievance: grievance._id,
    }));
    if (docs.length) await Notification.insertMany(docs);
  } catch (err) {
    console.error('notifySupporters failed:', err.message);
  }
};
