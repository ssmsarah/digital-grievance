/**
 * Seed script. Step 1: admin account only (idempotent).
 * Later steps extend this with sample notices, jobs and grievances.
 * Run: npm run seed
 */
require('dotenv').config();
require('../config/db'); // applies the DNS workaround for mongodb+srv
const mongoose = require('mongoose');
const User = require('../models/User');
const NotificationPreference = require('../models/NotificationPreference');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const local = /^mongodb:\/\/(127\.0\.0\.1|localhost)/.test(process.env.MONGO_URI || '');
  if (!process.env.ADMIN_PASSWORD && !local) {
    console.error('Set ADMIN_PASSWORD before seeding a remote database (the built-in default is public in the repo).');
    process.exit(1);
  }
  const email = (process.env.ADMIN_EMAIL || 'admin@portal.gov').toLowerCase();
  let admin = await User.findOne({ email });
  if (admin) {
    console.log(`Admin already exists: ${email}`);
  } else {
    admin = new User({ firstName: 'Portal', lastName: 'Admin', email, username: 'admin', userType: 'Staff' });
    await admin.setPassword(process.env.ADMIN_PASSWORD || 'Admin@12345');
    await admin.save();
    await NotificationPreference.create({ user: admin._id });
    console.log(`Admin created: ${email}`);
  }

  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
