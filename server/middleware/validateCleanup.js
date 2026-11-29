const validate = require('./validate');
const { removeUpload, uploadPath } = require('../utils/files');

/** Like validate, but deletes any files multer already saved when validation fails. */
module.exports = (req, res, next) =>
  validate(req, res, (err) => {
    if (err) {
      const files = [req.file, ...Object.values(req.files || {}).flat()].filter(Boolean);
      files.forEach((f) => removeUpload(uploadPath(f)));
    }
    next(err);
  });
