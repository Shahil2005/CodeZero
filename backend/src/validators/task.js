const { body } = require('express-validator');
const { TASK_STATUS, TASK_PRIORITY } = require('../utils/constants');

const createTaskValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().isString().withMessage('Description must be text'),
  body('assignedTo').optional({ nullable: true }).isMongoId().withMessage('Invalid assignee id'),
  body('status').optional().isIn(TASK_STATUS).withMessage('Invalid status'),
  body('priority').optional().isIn(TASK_PRIORITY).withMessage('Invalid priority'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid due date'),
];

const updateTaskValidator = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().isString().withMessage('Description must be text'),
  body('assignedTo').optional({ nullable: true }).isMongoId().withMessage('Invalid assignee id'),
  body('status').optional().isIn(TASK_STATUS).withMessage('Invalid status'),
  body('priority').optional().isIn(TASK_PRIORITY).withMessage('Invalid priority'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid due date'),
];

module.exports = { createTaskValidator, updateTaskValidator };
