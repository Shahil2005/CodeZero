import { Link } from 'react-router-dom';
import { getDashboardStats } from '../services/dashboardApi';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import { STATUS_STYLES } from '../utils/constants';

const BAR_COLORS = {
  Todo: 'bg-slate-400',
  'In Progress': 'bg-blue-500',
  Review: 'bg-amber-500',
  Done: 'bg-green-500',
};

export default function Dashboard() {
  const { data, loading, error } = useFetch(getDashboardStats, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const { totals, byStatus, recentTasks, projectProgress } = data;
  const statusKeys = Object.keys(byStatus);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-800">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Projects" value={totals.projects} />
        <StatCard label="Tasks" value={totals.tasks} />
        <StatCard label="Todo" value={byStatus.Todo} />
        <StatCard label="In Progress" value={byStatus['In Progress']} accent="text-blue-600" />
        <StatCard label="Review" value={byStatus.Review} accent="text-amber-600" />
        <StatCard label="Completed" value={byStatus.Done} accent="text-green-600" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Critical tasks" value={totals.critical} accent="text-red-600" />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-700">Task distribution</h2>
        {totals.tasks === 0 ? (
          <p className="text-sm text-slate-400">No tasks to show yet.</p>
        ) : (
          <div className="space-y-3">
            {statusKeys.map((status) => {
              const count = byStatus[status];
              const percent = Math.round((count / totals.tasks) * 100);
              return (
                <div key={status}>
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>{status}</span>
                    <span>
                      {count} ({percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full ${BAR_COLORS[status] || 'bg-slate-400'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Recent tasks</h2>
          {recentTasks.length === 0 ? (
            <EmptyState title="No tasks yet" />
          ) : (
            <ul className="space-y-2">
              {recentTasks.map((task) => (
                <li key={task._id} className="flex items-center justify-between gap-2">
                  <Link to={`/tasks/${task._id}`} className="truncate text-sm text-indigo-600">
                    {task.title}
                  </Link>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                      STATUS_STYLES[task.status] || ''
                    }`}
                  >
                    {task.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Project progress</h2>
          {projectProgress.length === 0 ? (
            <EmptyState title="No projects yet" />
          ) : (
            <div className="space-y-3">
              {projectProgress.map((p) => (
                <div key={p.projectId}>
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <Link to={`/projects/${p.projectId}`} className="text-indigo-600">
                      {p.name}
                    </Link>
                    <span>
                      {p.done}/{p.total} ({p.percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full bg-indigo-500" style={{ width: `${p.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
