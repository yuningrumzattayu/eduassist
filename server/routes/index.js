const express = require('express');

const healthRouter = require('./healthRoutes');
const authRouter = require('./authRoutes');

const router = express.Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);

module.exports = router;
