const mongoose = require('mongoose');
const { STATUSES } = require('../constants');

/** One row per status change; rendered as the timeline on the tracking page. */
const schema = new mongoose.Schema({
  grievance: { type: mongoose.Schema.Types.ObjectId, ref: 'Grievance', required: true, index: true },
  status: { type: String, enum: STATUSES, required: true },
  remarks: String,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('GrievanceStatusHistory', schema);
