const router = require('express').Router();
const auth = require('../middlewares/authentication');
const authorize = require('../middlewares/authorization');
const controller = require('../controllers/assessmentController');
router.get('/rankings', auth, authorize('ASSESSOR', 'ADMIN'), controller.rankings);
module.exports = router;
