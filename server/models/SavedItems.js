const mongoose = require('mongoose');
const { Schema } = mongoose;

const savedNoticeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    notice: { type: Schema.Types.ObjectId, ref: 'Notice', required: true },
  },
  { timestamps: true }
);
savedNoticeSchema.index({ user: 1, notice: 1 }, { unique: true });

const savedJobSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    job: { type: Schema.Types.ObjectId, ref: 'JobListing', required: true },
  },
  { timestamps: true }
);
savedJobSchema.index({ user: 1, job: 1 }, { unique: true });

module.exports = {
  SavedNotice: mongoose.model('SavedNotice', savedNoticeSchema),
  SavedJobListing: mongoose.model('SavedJobListing', savedJobSchema),
};
