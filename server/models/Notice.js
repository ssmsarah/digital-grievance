const mongoose = require('mongoose');
const { NOTICE_CATEGORIES } = require('../constants');

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, enum: NOTICE_CATEGORIES, default: 'general' },
    image: String,
    issueDate: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

noticeSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Notice', noticeSchema);
