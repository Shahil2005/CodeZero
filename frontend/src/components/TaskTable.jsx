import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

const TH = 'px-4 py-3 font-medium';

export default function TaskTable({ tasks }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400">
          <tr>
            <th className={TH}>Title</th>
            <th className={TH}>Status</th>
            <th className={TH}>Priority</th>
            <th className={TH}>Assignee</th>
            <th className={TH}>Due</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <tr key={task._id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link to={`/tasks/${task._id}`} className="font-medium text-indigo-600">
                  {task.title}
                </Link>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={task.status} />
              </td>
              <td className="px-4 py-3">
                <PriorityBadge priority={task.priority} />
              </td>
              <td className="px-4 py-3 text-slate-600">{task.assignedTo?.name || 'Unassigned'}</td>
              <td className="px-4 py-3 text-slate-600">
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
