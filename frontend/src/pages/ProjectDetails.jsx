import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProject, deleteProject } from '../services/projectApi';
import { getProjectTasks } from '../services/taskApi';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import TaskTable from '../components/TaskTable';
import TaskFilters from '../components/TaskFilters';
import useToast from '../hooks/useToast';
import getErrorMessage from '../utils/getErrorMessage';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  assignedTo: '',
  sortBy: 'createdAt',
  order: 'desc',
};

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data, loading, error } = useFetch(() => getProject(id), [id]);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [tasks, setTasks] = useState(null);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadTasks = useCallback(() => {
    setTasksLoading(true);
    setTasksError('');
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
    getProjectTasks(id, params)
      .then((res) => setTasks(res.data.data.tasks))
      .catch((err) => setTasksError(getErrorMessage(err)))
      .finally(() => setTasksLoading(false));
  }, [id, filters]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteProject(id);
      addToast('Project deleted');
      navigate('/projects');
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Could not delete project'));
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const { project } = data;
  const members = [project.owner, ...project.members];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/projects" className="text-sm text-indigo-600">
            &larr; Projects
          </Link>
          <h1 className="mt-1 text-xl font-semibold text-slate-800">{project.name}</h1>
          <p className="mt-1 text-sm text-slate-500">{project.description || 'No description'}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/projects/${id}/edit`}>
            <Button variant="secondary">Edit</Button>
          </Link>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Delete
          </Button>
        </div>
      </div>

      <ErrorMessage message={deleteError} />

      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Team</h2>
        <ul className="space-y-1 text-sm text-slate-600">
          <li>{project.owner?.name} (owner)</li>
          {project.members?.map((m) => (
            <li key={m._id}>{m.name}</li>
          ))}
        </ul>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">Tasks</h2>
        <Link to={`/projects/${id}/tasks/new`}>
          <Button>New task</Button>
        </Link>
      </div>

      <TaskFilters filters={filters} onChange={setFilters} members={members} />

      {tasksLoading && <LoadingSpinner />}
      <ErrorMessage message={tasksError} />
      {!tasksLoading && tasks && tasks.length === 0 && (
        <EmptyState
          title="No tasks found"
          message="Try adjusting the filters, or create a new task."
          action={
            <Link to={`/projects/${id}/tasks/new`}>
              <Button>New task</Button>
            </Link>
          }
        />
      )}
      {!tasksLoading && tasks && tasks.length > 0 && <TaskTable tasks={tasks} />}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete project"
        message="This permanently deletes the project and all of its tasks, comments and activity."
        confirmLabel="Delete project"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
