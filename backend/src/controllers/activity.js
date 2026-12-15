const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const { loadAccessibleTask } = require('../services/task');

const listActivity = asyncHandler(async (req, res) => {
  await loadAccessibleTask(req.params.taskId, req.user._id);
  const activity = await Activity.find({ task: req.params.taskId })
    .populate({ path: 'user', select: 'name email' })
    .sort('-createdAt');
  res.json({ success: true, data: { activity } });
});

module.exports = { listActivity };
