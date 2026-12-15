const { body } = require('express-validator');

const createProjectValidator = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('description').optional().isString().withMessage('Description must be text'),
  body('members').optional().isArray().withMessage('Members must be an array of user ids'),
  body('members.*').isMongoId().withMessage('Invalid member id'),
  body('memberEmails').optional().isArray().withMessage('memberEmails must be an array'),
  body('memberEmails.*').trim().isEmail().withMessage('Invalid member email'),
];

const updateProjectValidator = [
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty'),
  body('description').optional().isString().withMessage('Description must be text'),
  body('members').optional().isArray().withMessage('Members must be an array of user ids'),
  body('members.*').isMongoId().withMessage('Invalid member id'),
  body('memberEmails').optional().isArray().withMessage('memberEmails must be an array'),
  body('memberEmails.*').trim().isEmail().withMessage('Invalid member email'),
];

module.exports = { createProjectValidator, updateProjectValidator };
