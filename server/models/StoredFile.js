const mongoose = require('mongoose');

/** An uploaded file kept in MongoDB (used when there is no permanent disk, e.g. on Vercel). */
const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, // "<subdir/>name.ext", the part after /uploads/
  contentType: { type: String, required: true },
  data: { type: Buffer, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('StoredFile', schema);
