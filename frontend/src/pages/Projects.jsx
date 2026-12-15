import { Link } from 'react-router-dom';
import { getProjects } from '../services/projectApi';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';

export default function Projects() {
  const { data, loading, error } = useFetch(getProjects, []);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800">Projects</h1>
        <Link to="/projects/new">
          <Button>New project</Button>
        </Link>
      </div>

      {loading && <LoadingSpinner />}
      <ErrorMessage message={error} />

      {!loading && data && data.projects.length === 0 && (
        <EmptyState
          title="No projects yet"
          message="Create your first project to start tracking tasks."
          action={
            <Link to="/projects/new">
              <Button>New project</Button>
            </Link>
          }
        />
      )}

      {!loading && data && data.projects.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.projects.map((project) => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="block rounded-lg border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-sm"
            >
              <h2 className="font-semibold text-slate-800">{project.name}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                {project.description || 'No description'}
              </p>
              <p className="mt-3 text-xs text-slate-400">
                {(project.members?.length || 0) + 1} member
                {project.members?.length === 0 ? '' : 's'}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
