const { validationResult } = require('express-validator');
const { ApiError } = require('../utils/helpers');

/** Put after express-validator chains; turns failures into a 422 with field errors. */
module.exports = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = {};
  result.array().forEach((e) => { if (!errors[e.path]) errors[e.path] = e.msg; });
  next(new ApiError(422, 'Validation failed', errors));
};
