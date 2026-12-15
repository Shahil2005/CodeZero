const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// Collects express-validator results and forwards a 400 to the error handler.
module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(new ApiError(400, 'Validation failed', errors));
};
