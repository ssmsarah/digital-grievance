const { ApiError } = require('../utils/helpers');

const notFound = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

/** Central error handler: always responds { success:false, message, errors? } */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message || 'Server error';
  let errors = err.errors;

  if (err.name === 'ValidationError' && err.errors) { // mongoose validation
    status = 422;
    errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    message = 'Validation failed';
  } else if (err.name === 'CastError') { // bad ObjectId etc.
    status = 400; message = `Invalid ${err.path}`;
  } else if (err.code === 11000) { // duplicate key
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `${field} already exists`;
  } else if (err.name === 'MulterError') {
    status = 400;
  }

  if (status === 500) {
    console.error(err);
    message = 'Server error'; // internal details stay in the server log
  }
  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};

module.exports = { notFound, errorHandler };
