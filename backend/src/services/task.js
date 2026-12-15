const Task = require('../models/Task');
const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');
const { assertCanAccess, canAccess } = require('./project');

// Loads a task and its project, enforcing that the caller can access the project.
async function loadAccessibleTask(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  const project = await Project.findById(task.project);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  assertCanAccess(project, userId);
  return { task, project };
}

// An assignee must be a participant (owner or member) of the task's project.
function assertAssigneeInProject(project, assigneeId) {
  if (assigneeId && !canAccess(project, assigneeId)) {
    throw new ApiError(400, 'Assignee must be a member of the project');
  }
}

module.exports = { loadAccessibleTask, assertAssigneeInProject };
