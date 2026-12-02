/**
 * Where uploaded files live.
 *  - Default (local development, a normal server): the server's uploads/ folder.
 *  - On Vercel (or UPLOAD_STORAGE=mongo): inside MongoDB, because serverless hosts have no
 *    permanent disk. Files are still served from the same /uploads/<name> URLs.
 */
exports.DB_UPLOADS = Boolean(process.env.VERCEL) || process.env.UPLOAD_STORAGE === 'mongo';

// Vercel rejects request bodies over 4.5 MB, so uploads are kept below that everywhere.
exports.MAX_IMAGE_MB = 4;
exports.MAX_DOC_MB = 2; // per file; a job listing can carry two
