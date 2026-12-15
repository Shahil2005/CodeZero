const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');
const { loadAccessibleTask, assertAssigneeInProject } = require('../services/task');
const { log, ACTIVITY_ACTION } = require('../services/activity');

const POPULATE = [
  { path: 'assignedTo', select: 'name email' },
  { path: 'createdBy', select: 'name email' },
];

const PRIORITY_ORDER = { Low: 0, Medium: 1, High: 2, Critical: 3 };

// A single task also carries its project's team so the client can offer
// valid assignee options.
const GET_POPULATE = [
  ...POPULATE,
  {
    path: 'project',
    select: 'name owner members',
    populate: [
      { path: 'owner', select: 'name email' },
      { path: 'members', select: 'name email' },
    ],
  },
];

const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, status, priority, dueDate } = req.body;
  assertAssigneeInProject(req.project, assignedTo);

  const task = await Task.create({
    title,
    description,
    assignedTo: assignedTo || null,
    status,
    priority,
    dueDate: dueDate || null,
    project: req.project._id,
    createdBy: req.user._id,
  });
  await task.populate(POPULATE);

  await log(task._id, req.user._id, ACTIVITY_ACTION.TASK_CREATED, 'Task created');

  res.status(201).json({ success: true, data: { task } });
});

const listTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, assignedTo, sortBy, order } = req.query;

  const filter = { project: req.project._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignedTo) filter.assignedTo = assignedTo;
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };

  const direction = order === 'asc' ? 1 : -1;
  const dbSort = sortBy === 'dueDate' ? { dueDate: direction } : { createdAt: direction };

  let tasks = await Task.find(filter).populate(POPULATE).sort(dbSort);

  // Priority is an ordered enum, so sort it by rank rather than alphabetically.
  if (sortBy === 'priority') {
    tasks = [...tasks].sort(
      (a, b) => (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * direction
    );
  }

  res.json({ success: true, data: { tasks } });
});

const getTask = asyncHandler(async (req, res) => {
  const { task } = await loadAccessibleTask(req.params.id, req.user._id);
  await task.populate(GET_POPULATE);
  res.json({ success: true, data: { task } });
});

const updateTask = asyncHandler(async (req, res) => {
  const { task, project } = await loadAccessibleTask(req.params.id, req.user._id);
  const { title, description, assignedTo, status, priority, dueDate } = req.body;

  const previous = {
    status: task.status,
    priority: task.priority,
    assignedTo: task.assignedTo ? task.assignedTo.toString() : null,
  };

  if (assignedTo !== undefined) {
    assertAssigneeInProject(project, assignedTo);
    task.assignedTo = assignedTo || null;
  }
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate || null;

  await task.save();
  await task.populate(POPULATE);

  await logTaskChanges(task, req.user._id, previous, { status, priority, assignedTo });

  res.json({ success: true, data: { task } });
});

// Writes an activity entry for each meaningful field that changed.
async function logTaskChanges(task, userId, previous, incoming) {
  const { status, priority, assignedTo } = incoming;

  if (status !== undefined && status !== previous.status) {
    if (status === 'Done') {
      await log(task._id, userId, ACTIVITY_ACTION.TASK_COMPLETED, 'Task marked as Done');
    } else {
      await log(
        task._id,
        userId,
        ACTIVITY_ACTION.STATUS_CHANGED,
        `Status changed from ${previous.status} to ${status}`
      );
    }
  }

  if (priority !== undefined && priority !== previous.priority) {
    await log(
      task._id,
      userId,
      ACTIVITY_ACTION.PRIORITY_CHANGED,
      `Priority changed from ${previous.priority} to ${priority}`
    );
  }

  if (assignedTo !== undefined && (assignedTo || null) !== previous.assignedTo) {
    const name = task.assignedTo ? task.assignedTo.name : 'nobody';
    const action = previous.assignedTo
      ? ACTIVITY_ACTION.TASK_REASSIGNED
      : ACTIVITY_ACTION.TASK_ASSIGNED;
    await log(task._id, userId, action, `Assigned to ${name}`);
  }
}

const deleteTask = asyncHandler(async (req, res) => {
  const { task } = await loadAccessibleTask(req.params.id, req.user._id);
  await Comment.deleteMany({ task: task._id });
  await Activity.deleteMany({ task: task._id });
  await task.deleteOne();
  res.json({ success: true, data: { message: 'Task deleted' } });
});

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask };
