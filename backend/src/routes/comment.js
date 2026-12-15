const express = require('express');
const {
  listComments,
  addComment,
  updateComment,
  deleteComment,
} = require('../controllers/comment');
const { commentValidator } = require('../validators/comment');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');

// Flat routes mounted at /api/comments
const commentRouter = express.Router();
commentRouter.use(auth);
commentRouter.put('/:id', commentValidator, validate, updateComment);
commentRouter.delete('/:id', deleteComment);

// Nested routes mounted at /api/tasks/:taskId/comments
const taskCommentRouter = express.Router({ mergeParams: true });
taskCommentRouter.use(auth);
taskCommentRouter.get('/', listComments);
taskCommentRouter.post('/', commentValidator, validate, addComment);

module.exports = { commentRouter, taskCommentRouter };
