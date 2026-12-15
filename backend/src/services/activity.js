const Activity = require('../models/Activity');
const { ACTIVITY_ACTION } = require('../utils/constants');

// Records a single task activity entry.
function log(taskId, userId, action, description = '') {
  return Activity.create({ task: taskId, user: userId, action, description });
}

module.exports = { log, ACTIVITY_ACTION };
