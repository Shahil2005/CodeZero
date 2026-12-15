import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getTask, updateTask, deleteTask } from '../services/taskApi';
import { getActivity } from '../services/activityApi';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Button from '../components/Button';
import Select from '../components/Select';
import ConfirmDialog from '../components/ConfirmDialog';
import TaskComments from '../components/TaskComments';
import TaskActivity from '../components/TaskActivity';
import useToast from '../hooks/useToast';
import { TASK_STATUS, TASK_PRIORITY } from '../utils/constants';
import getErrorMessage from '../utils/getErrorMessage';

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data, loading, error, refetch } = useFetch(() => getTask(id), [id]);
  const [activity, setActivity] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadActivity = useCallback(() => {
    getActivity(id)
      .then((res) => setActivity(res.data.data.activity))
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const task = data?.task;

  const quickUpdate = async (payload) => {
    setActionError('');
    try {
      await updateTask(id, payload);
      await refetch();
      loadActivity();
      addToast('Task updated');
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setActionError('');
    try {
      await deleteTask(id);
      addToast('Task deleted');
      navigate(`/projects/${task.project._id}`);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not delete task'));
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!task) return null;

  const members = [task.project.owner, ...task.project.members];
  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...members.map((m) => ({ value: m._id, label: m.name })),
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to={`/projects/${task.project._id}`} className="text-sm text-indigo-600">
            &larr; {task.project.name}
          </Link>
          <h1 className="mt-1 text-xl font-semibold text-slate-800">{task.title}</h1>
        </div>
        <div className="flex gap-2">
          <Link to={`/tasks/${id}/edit`}>
            <Button variant="secondary">Edit</Button>
          </Link>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Delete
          </Button>
        </div>
      </div>

      <ErrorMessage message={actionError} />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Select
          label="Status"
          value={task.status}
          onChange={(e) => quickUpdate({ status: e.target.value })}
          options={TASK_STATUS}
        />
        <Select
          label="Priority"
          value={task.priority}
          onChange={(e) => quickUpdate({ priority: e.target.value })}
          options={TASK_PRIORITY}
        />
        <Select
          label="Assignee"
          value={task.assignedTo?._id || ''}
          onChange={(e) => quickUpdate({ assignedTo: e.target.value || null })}
          options={assigneeOptions}
        />
      </div>

      {task.description && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Description</h2>
          <p className="whitespace-pre-wrap text-sm text-slate-600">{task.description}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TaskComments taskId={id} onChange={loadActivity} />
        <TaskActivity activity={activity} />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete task"
        message="This permanently deletes the task and its comments and activity."
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
