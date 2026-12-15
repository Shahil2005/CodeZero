const Project = require('../models/Project');
const Task = require('../models/Task');
const { TASK_STATUS } = require('../utils/constants');

const TASK_POPULATE = [
  { path: 'assignedTo', select: 'name email' },
  { path: 'project', select: 'name' },
];

// Aggregates dashboard statistics scoped to the projects a user can access.
async function getStats(userId) {
  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  }).select('_id name');
  const projectIds = projects.map((p) => p._id);
  const match = { project: { $in: projectIds } };

  const totalTasks = await Task.countDocuments(match);
  const criticalTasks = await Task.countDocuments({ ...match, priority: 'Critical' });

  const statusRows = await Task.aggregate([
    { $match: match },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = Object.fromEntries(TASK_STATUS.map((s) => [s, 0]));
  statusRows.forEach((row) => {
    byStatus[row._id] = row.count;
  });

  const recentTasks = await Task.find(match).populate(TASK_POPULATE).sort('-createdAt').limit(5);
  const recentlyUpdated = await Task.find(match).populate(TASK_POPULATE).sort('-updatedAt').limit(5);

  const progressRows = await Task.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$project',
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] } },
      },
    },
  ]);
  const progressByProject = new Map(progressRows.map((r) => [r._id.toString(), r]));
  const projectProgress = projects.map((p) => {
    const row = progressByProject.get(p._id.toString());
    const total = row ? row.total : 0;
    const done = row ? row.done : 0;
    return {
      projectId: p._id,
      name: p.name,
      total,
      done,
      percent: total ? Math.round((done / total) * 100) : 0,
    };
  });

  return {
    totals: { projects: projects.length, tasks: totalTasks, critical: criticalTasks },
    byStatus,
    recentTasks,
    recentlyUpdated,
    projectProgress,
  };
}

module.exports = { getStats };
