const router = require('express').Router();
const auth = require('../middlewares/authentication');
const authorize = require('../middlewares/authorization');
const controller = require('../controllers/studentController');
router.use(auth);
router.get('/me', authorize('STUDENT'), controller.me);
router.get('/', authorize('OPERATOR', 'ADMIN'), controller.list);
module.exports = router;
