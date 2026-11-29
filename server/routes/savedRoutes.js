const router = require('express').Router();
const ctrl = require('../controllers/savedController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/notices', ctrl.notices.list);
router.post('/notices/:id', ctrl.notices.save);
router.delete('/notices/:id', ctrl.notices.unsave);
router.get('/jobs', ctrl.jobs.list);
router.post('/jobs/:id', ctrl.jobs.save);
router.delete('/jobs/:id', ctrl.jobs.unsave);

module.exports = router;
