const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { assertCanAccess, assertIsOwner } = require('../services/project');

// Loads the project named by a route param, checks the caller's permission,
// and attaches it as req.project. `ownerOnly` requires the caller to be owner.
function authorizeProject({ param = 'id', ownerOnly = false } = {}) {
  return asyncHandler(async (req, res, next) => {
    const project = await Project.findById(req.params[param]);
    if (!project) {
      throw new ApiError(404, 'Project not found');
    }

    if (ownerOnly) {
      assertIsOwner(project, req.user._id);
    } else {
      assertCanAccess(project, req.user._id);
    }

    req.project = project;
    next();
  });
}

module.exports = authorizeProject;
