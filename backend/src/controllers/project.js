const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const { deleteProjectAndContents, resolveMemberEmails } = require('../services/project');

const POPULATE = [
  { path: 'owner', select: 'name email' },
  { path: 'members', select: 'name email' },
];

const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  })
    .populate(POPULATE)
    .sort('-createdAt');

  res.json({ success: true, data: { projects } });
});

const createProject = asyncHandler(async (req, res) => {
  const { name, description, members, memberEmails } = req.body;
  const memberIds = memberEmails
    ? await resolveMemberEmails(memberEmails, req.user._id)
    : members || [];

  const project = await Project.create({
    name,
    description,
    members: memberIds,
    owner: req.user._id,
  });
  await project.populate(POPULATE);

  res.status(201).json({ success: true, data: { project } });
});

const getProject = asyncHandler(async (req, res) => {
  await req.project.populate(POPULATE);
  res.json({ success: true, data: { project: req.project } });
});

const updateProject = asyncHandler(async (req, res) => {
  const { name, description, members, memberEmails } = req.body;

  if (name !== undefined) req.project.name = name;
  if (description !== undefined) req.project.description = description;
  if (memberEmails !== undefined) {
    req.project.members = await resolveMemberEmails(memberEmails, req.project.owner);
  } else if (members !== undefined) {
    req.project.members = members;
  }

  await req.project.save();
  await req.project.populate(POPULATE);

  res.json({ success: true, data: { project: req.project } });
});

const deleteProject = asyncHandler(async (req, res) => {
  await deleteProjectAndContents(req.project._id);
  res.json({ success: true, data: { message: 'Project deleted' } });
});

module.exports = {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
};
