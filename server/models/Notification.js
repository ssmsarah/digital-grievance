const mongoose = require('mongoose');
const { Schema } = mongoose;
const { NOTIFICATION_TYPES } = require('../constants');

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: NOTIFICATION_TYPES, required: true },
  title: { type: String, required: true },
  body: String,
  url: String, // client route to open when clicked
  isRead: { type: Boolean, default: false },
  relatedNotice: { type: Schema.Types.ObjectId, ref: 'Notice' },
  relatedJob: { type: Schema.Types.ObjectId, ref: 'JobListing' },
  relatedGrievance: { type: Schema.Types.ObjectId, ref: 'Grievance' },
  createdAt: { type: Date, default: Date.now },
});

schema.index({ user: 1, isRead: 1 });
schema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', schema);
