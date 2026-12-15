const express = require('express');
const { listActivity } = require('../controllers/activity');
const auth = require('../middleware/auth');

// Nested routes mounted at /api/tasks/:taskId/activity
const router = express.Router({ mergeParams: true });
router.use(auth);
router.get('/', listActivity);

module.exports = router;
