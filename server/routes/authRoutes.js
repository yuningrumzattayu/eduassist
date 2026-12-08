const express = require('express');
const AuthController = require('../controllers/authController');
const authentication = require('../middlewares/authentication');

const router = express.Router();
router.post('/login', AuthController.login);
router.get('/me', authentication, AuthController.me);

module.exports = router;
