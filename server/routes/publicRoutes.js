const router = require('express').Router();
const ctrl = require('../controllers/publicController');

router.get('/home', ctrl.home); // no login: previews for the home page

module.exports = router;
