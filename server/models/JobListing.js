const mongoose = require('mongoose');
const { startOfToday } = require('../utils/helpers');

const jobSchema = new mongoose.Schema(
  {
    jobTitle: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    departmentLocation: String,
    issueDate: { type: Date, default: Date.now },
    deadline: { type: Date, required: true },
    jobDescription: { type: String, required: true },
    ageRequirement: String,
    jobRequirements: String,
    contactInformation: String,
    contactEmail: String,
    attachment1: String, // any file type
    attachment2: String,
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

/** Computed: Closed (admin switched off) > Expired (past deadline) > Active */
jobSchema.virtual('status').get(function () {
  if (!this.isActive) return 'Closed';
  return this.deadline < startOfToday() ? 'Expired' : 'Active';
});

jobSchema.index({ jobTitle: 'text', department: 'text' });

module.exports = mongoose.model('JobListing', jobSchema);
