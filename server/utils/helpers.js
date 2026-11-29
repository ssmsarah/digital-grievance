/** Error with an HTTP status code; the central error handler turns it into JSON. */
class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

/** Wrap async route handlers so rejected promises reach the error handler. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Parse ?page=&limit= into safe numbers (limit capped at 100). */
const getPagination = (req, defaultLimit = 10) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || defaultLimit, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
};

/** Standard paginated response body. */
const paginated = (data, total, { page, limit }) => ({
  success: true,
  data,
  pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
});

/** Escape user text before putting it in a RegExp. */
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { ApiError, asyncHandler, getPagination, paginated, escapeRegex };
