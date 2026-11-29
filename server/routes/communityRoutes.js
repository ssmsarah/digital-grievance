const router = require('express').Router();
const ctrl = require('../controllers/communityController');
const { protect, optionalAuth } = require('../middleware/auth');

// Public: anyone can look. Only the vote needs a login.
router.get('/', optionalAuth, ctrl.list);
router.get('/map', ctrl.map);
router.get('/:id', optionalAuth, ctrl.getOne);
router.post('/:id/support', protect, ctrl.toggleSupport);

module.exports = router;
