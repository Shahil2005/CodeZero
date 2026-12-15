const express = require('express');
const {
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask,
} = require('../controllers/task');
const { createTaskValidator, updateTaskValidator } = require('../validators/task');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const authorizeProject = require('../middleware/authorizeProject');

// Flat routes mounted at /api/tasks
const taskRouter = express.Router();
taskRouter.use(auth);
taskRouter.get('/:id', getTask);
taskRouter.put('/:id', updateTaskValidator, validate, updateTask);
taskRouter.delete('/:id', deleteTask);

// Nested routes mounted at /api/projects/:projectId/tasks
const projectTaskRouter = express.Router({ mergeParams: true });
projectTaskRouter.use(auth);
projectTaskRouter.get('/', authorizeProject({ param: 'projectId' }), listTasks);
projectTaskRouter.post(
  '/',
  createTaskValidator,
  validate,
  authorizeProject({ param: 'projectId' }),
  createTask
);

module.exports = { taskRouter, projectTaskRouter };
