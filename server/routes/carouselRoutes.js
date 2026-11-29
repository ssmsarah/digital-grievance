const router = require('express').Router();
const ctrl = require('../controllers/carouselController');
const { protect, staffRequired } = require('../middleware/auth');
const { carouselUpload } = require('../middleware/upload');

router.get('/', ctrl.listPublic); // public: used by the home page
router.get('/admin', protect, staffRequired, ctrl.listAll);
router.post('/', protect, staffRequired, carouselUpload.single('image'), ctrl.create);
router.patch('/:id', protect, staffRequired, ctrl.update);
router.delete('/:id', protect, staffRequired, ctrl.remove);

module.exports = router;
