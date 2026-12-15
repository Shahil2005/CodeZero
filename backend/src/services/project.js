const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Activity = require('../models/Activity');
const ApiError = require('../utils/ApiError');

function canAccess(project, userId) {
  const uid = userId.toString();
  if (project.owner.toString() === uid) return true;
  return project.members.some((m) => m.toString() === uid);
}

function isOwner(project, userId) {
  return project.owner.toString() === userId.toString();
}

function assertCanAccess(project, userId) {
  if (!canAccess(project, userId)) {
    throw new ApiError(403, 'You do not have access to this project');
  }
}

function assertIsOwner(project, userId) {
  if (!isOwner(project, userId)) {
    throw new ApiError(403, 'Only the project owner can perform this action');
  }
}

// Removes a project together with its tasks, comments and activity.
async function deleteProjectAndContents(projectId) {
  const tasks = await Task.find({ project: projectId }).select('_id');
  const taskIds = tasks.map((t) => t._id);

  await Comment.deleteMany({ task: { $in: taskIds } });
  await Activity.deleteMany({ task: { $in: taskIds } });
  await Task.deleteMany({ project: projectId });
  await Project.deleteOne({ _id: projectId });
}

module.exports = {
  canAccess,
  isOwner,
  assertCanAccess,
  assertIsOwner,
  deleteProjectAndContents,
};
