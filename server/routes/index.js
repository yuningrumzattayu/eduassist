const express = require('express');

const healthRouter = require('./healthRoutes');
const authRouter = require('./authRoutes');
const applicationRouter = require('./applicationRoutes');
const studentRouter = require('./studentRoutes');
const assessmentRouter = require('./assessmentRoutes');
const dashboardRouter = require('./dashboardRoutes');

const router = express.Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/applications', applicationRouter);
router.use('/students', studentRouter);
router.use('/assessments', assessmentRouter);
router.use('/dashboard', dashboardRouter);

module.exports = router;
