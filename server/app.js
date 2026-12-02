const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { DB_UPLOADS } = require('./config/storage');

const app = express();

// Behind a proxy (Vercel, nginx) the real visitor IP is in X-Forwarded-For. Without this every
// visitor looks like the proxy and shares one login rate limit.
if (process.env.TRUST_PROXY || process.env.VERCEL) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);

// Security headers. crossOriginResourcePolicy relaxed so the React app can load /uploads images.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
// Same-origin deployments (Vercel, or the Vite proxy) need no CORS; only allow another site if CLIENT_URL says so.
app.use(cors({ origin: process.env.CLIENT_URL || false, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Uploaded files (images, attachments)
if (DB_UPLOADS) app.get('/uploads/*', require('./utils/mongoStorage').serve);
else app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => res.json({ success: true, status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/check', require('./routes/checkRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/grievances', require('./routes/grievanceRoutes'));
app.use('/api/notices', require('./routes/noticeRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/saved', require('./routes/savedRoutes'));
app.use('/api/community', require('./routes/communityRoutes'));
app.use('/api/carousel', require('./routes/carouselRoutes'));
// Later: profile + admin user management

app.use(notFound);
app.use(errorHandler);

module.exports = app;
