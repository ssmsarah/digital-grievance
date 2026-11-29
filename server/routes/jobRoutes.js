const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/jobController');
const validateCleanup = require('../middleware/validateCleanup');
const { protect, staffRequired } = require('../middleware/auth');
const { documentUpload } = require('../middleware/upload');

const rules = (required) => {
  const opt = (c) => (required ? c : c.optional());
  return [
    opt(body('jobTitle')).trim().isLength({ min: 3, max: 200 }).withMessage('Job title must be 3-200 characters'),
    opt(body('department')).trim().notEmpty().withMessage('Department is required'),
    opt(body('deadline')).isISO8601().withMessage('Valid deadline is required'),
    opt(body('jobDescription')).trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
    body('issueDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid issue date'),
    body('contactEmail').optional({ values: 'falsy' }).isEmail().withMessage('Invalid contact email'),
  ];
};

const files = documentUpload.fields([{ name: 'attachment1', maxCount: 1 }, { name: 'attachment2', maxCount: 1 }]);

router.use(protect);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);
router.post('/', staffRequired, files, rules(true), validateCleanup, ctrl.create);
router.put('/:id', staffRequired, files, rules(false), validateCleanup, ctrl.update);
router.delete('/:id', staffRequired, ctrl.remove);

module.exports = router;
