const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/grievanceController');
const validate = require('../middleware/validate');
const validateCleanup = require('../middleware/validateCleanup');
const { protect, staffRequired } = require('../middleware/auth');
const { imageUpload } = require('../middleware/upload');
const { GRIEVANCE_CATEGORIES, PRIORITIES, STATUSES } = require('../constants');

const createRules = [
  body('category').isIn(GRIEVANCE_CATEGORIES).withMessage('Choose a valid category'),
  body('subject').trim().isLength({ min: 5, max: 200 }).withMessage('Subject must be 5-200 characters'),
  body('description').trim().isLength({ min: 20, max: 5000 }).withMessage('Description must be 20-5000 characters'),
  body('priority').optional({ values: 'falsy' }).isIn(PRIORITIES).withMessage('Invalid priority'),
  body('locationUrl').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Location too long'),
];

const updateRules = [
  body('category').optional().isIn(GRIEVANCE_CATEGORIES).withMessage('Choose a valid category'),
  body('subject').optional().trim().isLength({ min: 5, max: 200 }).withMessage('Subject must be 5-200 characters'),
  body('description').optional().trim().isLength({ min: 20, max: 5000 }).withMessage('Description must be 20-5000 characters'),
  body('priority').optional({ values: 'falsy' }).isIn(PRIORITIES).withMessage('Invalid priority'),
  body('locationUrl').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Location too long'),
];

const statusRules = [
  body('status').isIn(STATUSES).withMessage('Invalid status'),
  body('remarks').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }).withMessage('Remarks too long'),
  body('priority').optional({ values: 'falsy' }).isIn(PRIORITIES).withMessage('Invalid priority'),
];

router.use(protect);

// Staff
router.get('/admin/all', staffRequired, ctrl.listAll);
router.get('/admin/stats', staffRequired, ctrl.stats);
router.patch('/:id/public', staffRequired, body('decision').isIn(['Approved', 'Declined']).withMessage('Invalid decision'), validate, ctrl.decidePublic);
router.patch('/:id/status', staffRequired, statusRules, validate, ctrl.updateStatus);

// Citizen
router.post('/', imageUpload.single('attachment'), createRules, validateCleanup, ctrl.create);
router.get('/', ctrl.listMine);
router.get('/:id', ctrl.getOne);
router.patch('/:id', imageUpload.single('attachment'), updateRules, validateCleanup, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
