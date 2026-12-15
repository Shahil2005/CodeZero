const express = require('express');
const {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
} = require('../controllers/project');
const { createProjectValidator, updateProjectValidator } = require('../validators/project');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const authorizeProject = require('../middleware/authorizeProject');

const router = express.Router();

router.use(auth);

router.get('/', listProjects);
router.post('/', createProjectValidator, validate, createProject);
router.get('/:id', authorizeProject(), getProject);
router.put(
  '/:id',
  updateProjectValidator,
  validate,
  authorizeProject({ ownerOnly: true }),
  updateProject
);
router.delete('/:id', authorizeProject({ ownerOnly: true }), deleteProject);

module.exports = router;
