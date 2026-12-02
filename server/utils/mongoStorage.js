const path = require('path');
const crypto = require('crypto');
const StoredFile = require('../models/StoredFile');
const { ApiError, asyncHandler } = require('./helpers');

/** "/uploads/carousel/x.png" (or a path relative to uploads/) -> "carousel/x.png". */
const keyOf = (rel) => String(rel).replace(/\\/g, '/').replace(/^\/+/, '').replace(/^uploads\//, '');

/**
 * multer storage engine that keeps the file in MongoDB. It reports the same
 * { filename, path } a disk upload would, so the controllers need no changes.
 */
class MongoStorage {
  constructor({ root, dest, extMap }) {
    this.root = root; this.dest = dest; this.extMap = extMap;
  }

  _handleFile(_req, file, cb) {
    const chunks = [];
    file.stream.on('data', (c) => chunks.push(c));
    file.stream.on('error', cb);
    file.stream.on('end', async () => {
      try {
        const filename = crypto.randomBytes(16).toString('hex') + this.extMap[file.mimetype];
        const full = path.join(this.dest, filename);
        const data = Buffer.concat(chunks);
        await StoredFile.create({ key: keyOf(path.relative(this.root, full)), contentType: file.mimetype, data });
        cb(null, { filename, path: full, size: data.length });
      } catch (err) { cb(err); }
    });
  }

  // Called by multer when a request fails after some files were already stored.
  _removeFile(_req, file, cb) {
    StoredFile.deleteOne({ key: keyOf(path.relative(this.root, file.path)) }).then(() => cb(null), cb);
  }
}

/** GET /uploads/* when files live in MongoDB. */
const serve = asyncHandler(async (req, res) => {
  const doc = await StoredFile.findOne({ key: keyOf(req.params[0]) });
  if (!doc) throw new ApiError(404, 'File not found');
  res.set({
    'Content-Type': doc.contentType,
    'Content-Length': doc.data.length,
    'Cache-Control': 'public, max-age=31536000, immutable', // names are random and never reused
  });
  res.end(doc.data);
});

module.exports = { MongoStorage, serve, keyOf };
