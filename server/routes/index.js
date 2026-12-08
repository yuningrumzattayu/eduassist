const express = require('express');

const healthRouter = require('./healthRoutes');

const router = express.Router();

router.use('/health', healthRouter);

module.exports = router;
