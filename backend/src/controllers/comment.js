const Comment = require('../models/Comment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { loadAccessibleTask } = require('../services/task');
const { log, ACTIVITY_ACTION } = require('../services/activity');

const AUTHOR = { path: 'author', select: 'name email' };

const listComments = asyncHandler(async (req, res) => {
  await loadAccessibleTask(req.params.taskId, req.user._id);
  const comments = await Comment.find({ task: req.params.taskId })
    .populate(AUTHOR)
    .sort('createdAt');
  res.json({ success: true, data: { comments } });
});

const addComment = asyncHandler(async (req, res) => {
  const { task } = await loadAccessibleTask(req.params.taskId, req.user._id);
  const comment = await Comment.create({
    task: task._id,
    author: req.user._id,
    content: req.body.content,
  });
  await comment.populate(AUTHOR);

  await log(task._id, req.user._id, ACTIVITY_ACTION.COMMENT_ADDED, 'Comment added');

  res.status(201).json({ success: true, data: { comment } });
});

async function loadOwnComment(commentId, userId) {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, 'Comment not found');
  }
  if (comment.author.toString() !== userId.toString()) {
    throw new ApiError(403, 'You can only modify your own comment');
  }
  return comment;
}

const updateComment = asyncHandler(async (req, res) => {
  const comment = await loadOwnComment(req.params.id, req.user._id);
  comment.content = req.body.content;
  await comment.save();
  await comment.populate(AUTHOR);
  res.json({ success: true, data: { comment } });
});

const deleteComment = asyncHandler(async (req, res) => {
  const comment = await loadOwnComment(req.params.id, req.user._id);
  await comment.deleteOne();
  res.json({ success: true, data: { message: 'Comment deleted' } });
});

module.exports = { listComments, addComment, updateComment, deleteComment };
