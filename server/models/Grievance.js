const mongoose = require('mongoose');
const { GRIEVANCE_CATEGORIES, PRIORITIES, STATUSES, PUBLIC_STATUSES } = require('../constants');

const grievanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: GRIEVANCE_CATEGORIES, required: true },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    status: { type: String, enum: STATUSES, default: 'Pending', index: true },
    locationUrl: String, // "lat, lng"
    attachment: String, // image path
    // Community board: the citizen asks, an admin approves. Only 'Approved' is ever shown publicly.
    publicStatus: { type: String, enum: PUBLIC_STATUSES, default: 'None', index: true },
    supportCount: { type: Number, default: 0, min: 0 },
    isSpam: { type: Boolean, default: false },
    spamScore: { type: Number, default: 0, min: 0, max: 100 },
    resolutionNote: String,
    resolvedAt: Date,
    rejectedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Grievance', grievanceSchema);
