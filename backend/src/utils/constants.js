const TASK_STATUS = ['Todo', 'In Progress', 'Review', 'Done'];
const TASK_PRIORITY = ['Low', 'Medium', 'High', 'Critical'];

const ACTIVITY_ACTION = {
  TASK_CREATED: 'Task created',
  TASK_ASSIGNED: 'Task assigned',
  TASK_REASSIGNED: 'Task reassigned',
  STATUS_CHANGED: 'Status changed',
  PRIORITY_CHANGED: 'Priority changed',
  TASK_COMPLETED: 'Task completed',
  COMMENT_ADDED: 'Comment added',
};

module.exports = { TASK_STATUS, TASK_PRIORITY, ACTIVITY_ACTION };
