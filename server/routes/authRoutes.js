const router = require('express').Router();
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/authController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { GENDERS } = require('../constants');

// Brute-force protection: 10 attempts / 15 min per IP on login endpoints
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true, // only failed attempts count
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
});

const signupRules = [
  body('firstName').trim().notEmpty().withMessage('First name is required').isLength({ max: 50 }).withMessage('First name is too long'),
  body('lastName').trim().notEmpty().withMessage('Last name is required').isLength({ max: 50 }).withMessage('Last name is too long'),
  // Stored exactly as typed (the model lowercases it). Rewriting addresses here would stop people logging in.
  body('email').isString().withMessage('Valid email is required').trim().isEmail().withMessage('Valid email is required'),
  body('username').optional({ values: 'falsy' }).trim()
    .matches(/^[a-zA-Z0-9_.]{3,30}$/).withMessage('Username must be 3-30 letters, numbers, _ or .'),
  body('password').isString().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Za-z]/).withMessage('Password needs a letter').matches(/\d/).withMessage('Password needs a number'),
  body('address').optional().trim().isLength({ max: 200 }).withMessage('Address too long'),
  body('municipality').optional().trim().isLength({ max: 100 }).withMessage('Municipality too long'),
  body('phoneNumber').optional({ values: 'falsy' }).matches(/^[0-9+\-\s]{7,15}$/).withMessage('Invalid phone number'),
  body('dob').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid date of birth'),
  body('gender').optional({ values: 'falsy' }).isIn(GENDERS).withMessage('Invalid gender'),
];

const loginRules = [
  body('email').isString().withMessage('Valid email is required').trim().isEmail().withMessage('Valid email is required'),
  body('password').isString().withMessage('Password is required').notEmpty().withMessage('Password is required'),
];

const profileRules = [
  body('firstName').optional().trim().notEmpty().withMessage('First name is required').isLength({ max: 50 }).withMessage('First name is too long'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name is required').isLength({ max: 50 }).withMessage('Last name is too long'),
  body('phoneNumber').optional({ values: 'falsy' }).matches(/^[0-9+\-\s]{7,15}$/).withMessage('Invalid phone number'),
  body('dob').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid date of birth'),
  body('gender').optional({ values: 'falsy' }).isIn(GENDERS).withMessage('Invalid gender'),
  body('address').optional().trim().isLength({ max: 200 }).withMessage('Address too long'),
  body('municipality').optional().trim().isLength({ max: 100 }).withMessage('Municipality too long'),
];

const passwordRules = [
  body('currentPassword').isString().withMessage('Current password is required').notEmpty().withMessage('Current password is required'),
  body('newPassword').isString().withMessage('New password is required').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Za-z]/).withMessage('Password needs a letter').matches(/\d/).withMessage('Password needs a number'),
];

router.post('/signup', signupRules, validate, ctrl.signup);
router.post('/login', loginLimiter, loginRules, validate, ctrl.login);
router.post('/admin-login', loginLimiter, loginRules, validate, ctrl.adminLogin);
router.post('/logout', ctrl.logout);
router.get('/me', protect, ctrl.me);
router.patch('/me', protect, profileRules, validate, ctrl.updateMe);
router.post('/change-password', protect, loginLimiter, passwordRules, validate, ctrl.changePassword);

module.exports = router;
