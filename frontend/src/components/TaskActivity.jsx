export default function TaskActivity({ activity }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-slate-700">Activity</h2>
      {activity.length === 0 ? (
        <p className="text-sm text-slate-400">No activity yet.</p>
      ) : (
        <ul className="space-y-3">
          {activity.map((a) => (
            <li key={a._id} className="border-l-2 border-slate-200 pl-3">
              <p className="text-sm text-slate-700">
                <span className="font-medium">{a.user?.name}</span> — {a.action}
              </p>
              {a.description && <p className="text-xs text-slate-500">{a.description}</p>}
              <p className="text-xs text-slate-400">{new Date(a.createdAt).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
