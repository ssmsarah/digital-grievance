const router = require('express').Router();
const ctrl = require('../controllers/checkController');

router.get('/username', ctrl.username);
router.get('/email', ctrl.email);
router.get('/phone', ctrl.phone);

module.exports = router;
