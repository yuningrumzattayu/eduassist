const router = require('express').Router();
const authentication = require('../middlewares/authentication');
const authorize = require('../middlewares/authorization');
const controller = require('../controllers/dashboardController');

router.get('/summary', authentication, authorize('OPERATOR', 'ASSESSOR', 'ADMIN'), controller.summary);
module.exports = router;
