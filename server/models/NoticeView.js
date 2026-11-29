const mongoose = require('mongoose');

/** Analytics: one row per notice view (powers "top viewed notices"). */
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notice: { type: mongoose.Schema.Types.ObjectId, ref: 'Notice', required: true, index: true },
  viewedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('NoticeView', schema);
