const { body } = require('express-validator');

const createProjectValidator = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('description').optional().isString().withMessage('Description must be text'),
  body('members').optional().isArray().withMessage('Members must be an array of user ids'),
  body('members.*').isMongoId().withMessage('Invalid member id'),
];

const updateProjectValidator = [
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty'),
  body('description').optional().isString().withMessage('Description must be text'),
  body('members').optional().isArray().withMessage('Members must be an array of user ids'),
  body('members.*').isMongoId().withMessage('Invalid member id'),
];

module.exports = { createProjectValidator, updateProjectValidator };
