const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/noticeController');
const validateCleanup = require('../middleware/validateCleanup');
const { protect, staffRequired } = require('../middleware/auth');
const { imageUpload } = require('../middleware/upload');
const { NOTICE_CATEGORIES } = require('../constants');

const rules = (required) => {
  const opt = (c) => (required ? c : c.optional());
  return [
    opt(body('title')).trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
    opt(body('description')).trim().isLength({ min: 10, max: 10000 }).withMessage('Description must be 10-10000 characters'),
    body('category').optional({ values: 'falsy' }).isIn(NOTICE_CATEGORIES).withMessage('Invalid category'),
    body('issueDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid issue date'),
  ];
};

router.use(protect);
router.get('/admin/top-viewed', staffRequired, ctrl.topViewed);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);
router.post('/', staffRequired, imageUpload.single('image'), rules(true), validateCleanup, ctrl.create);
router.put('/:id', staffRequired, imageUpload.single('image'), rules(false), validateCleanup, ctrl.update);
router.delete('/:id', staffRequired, ctrl.remove);

module.exports = router;
