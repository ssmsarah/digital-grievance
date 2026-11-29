const mongoose = require('mongoose');

/** One "me too" from one citizen on one public grievance. */
const schema = new mongoose.Schema({
  grievance: { type: mongoose.Schema.Types.ObjectId, ref: 'Grievance', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});
schema.index({ grievance: 1, user: 1 }, { unique: true }); // one vote per person

module.exports = mongoose.model('GrievanceSupport', schema);
