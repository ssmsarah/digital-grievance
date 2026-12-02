const fs = require('fs');
const path = require('path');

const { DB_UPLOADS } = require('../config/storage');
const StoredFile = require('../models/StoredFile');
const { keyOf } = require('./mongoStorage');

const UPLOADS = path.join(__dirname, '..', 'uploads');

/** Delete an uploaded file by its stored path ("/uploads/x.png"). Ignores anything outside uploads/. */
exports.removeUpload = (rel) => {
  if (!rel) return;
  if (DB_UPLOADS) { StoredFile.deleteOne({ key: keyOf(rel) }).catch(() => {}); return; }
  const full = path.resolve(__dirname, '..', String(rel).replace(/^[/\\]+/, ''));
  if (!full.startsWith(UPLOADS + path.sep)) return;
  fs.unlink(full, () => {});
};

/** Stored path for a multer file. */
exports.uploadPath = (file) =>
  file ? `/uploads/${path.relative(UPLOADS, file.path).split(path.sep).join('/')}` : undefined;
