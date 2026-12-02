const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { ApiError } = require('../utils/helpers');
const { MongoStorage } = require('../utils/mongoStorage');
const { DB_UPLOADS, MAX_IMAGE_MB, MAX_DOC_MB } = require('../config/storage');

const UPLOADS = path.join(__dirname, '..', 'uploads');

const IMAGE_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const DOC_EXT = {
  ...IMAGE_EXT,
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

/**
 * Build a multer instance. The extension always comes from the verified mimetype map
 * (never the client filename), so HTML/SVG/JS files can't be uploaded and served back.
 */
const makeUpload = (extMap, { maxMB, files = 1, subdir = '', message }) => {
  const dest = path.join(UPLOADS, subdir);
  if (!DB_UPLOADS) fs.mkdirSync(dest, { recursive: true }); // serverless hosts have a read-only disk
  return multer({
    storage: DB_UPLOADS
      ? new MongoStorage({ root: UPLOADS, dest, extMap })
      : multer.diskStorage({
        destination: dest,
        filename: (_req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + extMap[file.mimetype]),
      }),
    limits: { fileSize: maxMB * 1024 * 1024, files },
    fileFilter: (_req, file, cb) => (extMap[file.mimetype] ? cb(null, true) : cb(new ApiError(415, message))),
  });
};

const imageMsg = 'Only JPG, PNG or WebP images are allowed';

module.exports = {
  imageUpload: makeUpload(IMAGE_EXT, { maxMB: MAX_IMAGE_MB, message: imageMsg }),
  carouselUpload: makeUpload(IMAGE_EXT, { maxMB: MAX_IMAGE_MB, subdir: 'carousel', message: imageMsg }),
  documentUpload: makeUpload(DOC_EXT, {
    maxMB: MAX_DOC_MB, files: 2, message: 'Only PDF, Word documents or JPG/PNG/WebP images are allowed',
  }),
};
