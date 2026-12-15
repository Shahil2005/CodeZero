const express = require('express');
const authRoutes = require('./auth');
const projectRoutes = require('./project');
const { taskRouter, projectTaskRouter } = require('./task');
const { commentRouter, taskCommentRouter } = require('./comment');
const activityRouter = require('./activity');
const dashboardRoutes = require('./dashboard');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/projects/:projectId/tasks', projectTaskRouter);
router.use('/tasks/:taskId/comments', taskCommentRouter);
router.use('/tasks/:taskId/activity', activityRouter);
router.use('/tasks', taskRouter);
router.use('/comments', commentRouter);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
