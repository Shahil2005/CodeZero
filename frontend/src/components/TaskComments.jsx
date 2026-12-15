import { useState, useEffect, useCallback } from 'react';
import { getComments, addComment, updateComment, deleteComment } from '../services/commentApi';
import useAuth from '../hooks/useAuth';
import Textarea from './Textarea';
import Button from './Button';
import ErrorMessage from './ErrorMessage';
import LoadingSpinner from './LoadingSpinner';
import getErrorMessage from '../utils/getErrorMessage';

export default function TaskComments({ taskId, onChange }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    getComments(taskId)
      .then((res) => setComments(res.data.data.comments))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [taskId]);

  useEffect(() => {
    load();
  }, [load]);

  const notify = () => onChange && onChange();

  const submit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setError('');
    try {
      await addComment(taskId, { content });
      setContent('');
      load();
      notify();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const saveEdit = async (id) => {
    if (!editValue.trim()) return;
    try {
      await updateComment(id, { content: editValue });
      setEditingId(null);
      setEditValue('');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const remove = async (id) => {
    try {
      await deleteComment(id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-slate-700">Comments</h2>
      <ErrorMessage message={error} />

      <form onSubmit={submit} className="mb-4 space-y-2">
        <Textarea
          rows={2}
          placeholder="Add a comment..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <Button type="submit" disabled={!content.trim()}>
          Comment
        </Button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : comments.length === 0 ? (
        <p className="text-sm text-slate-400">No comments yet.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c._id} className="rounded-md bg-slate-50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">{c.author?.name}</span>
                <span className="text-xs text-slate-400">
                  {new Date(c.createdAt).toLocaleString()}
                </span>
              </div>
              {editingId === c._id ? (
                <div className="mt-2 space-y-2">
                  <Textarea rows={2} value={editValue} onChange={(e) => setEditValue(e.target.value)} />
                  <div className="flex gap-2">
                    <Button onClick={() => saveEdit(c._id)}>Save</Button>
                    <Button variant="secondary" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{c.content}</p>
              )}
              {user?._id === c.author?._id && editingId !== c._id && (
                <div className="mt-2 flex gap-3 text-xs">
                  <button
                    type="button"
                    className="text-indigo-600"
                    onClick={() => {
                      setEditingId(c._id);
                      setEditValue(c.content);
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="text-red-600" onClick={() => remove(c._id)}>
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
