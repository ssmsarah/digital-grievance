const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  newNotices: { type: Boolean, default: true },
  grievanceUpdates: { type: Boolean, default: true },
  newJobListings: { type: Boolean, default: true },
});

module.exports = mongoose.model('NotificationPreference', schema);
