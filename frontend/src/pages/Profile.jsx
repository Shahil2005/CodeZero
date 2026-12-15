import useAuth from '../hooks/useAuth';
import Button from '../components/Button';

export default function Profile() {
  const { user, logout } = useAuth();
  if (!user) return null;

  const joined = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—';

  return (
    <div className="max-w-lg">
      <h1 className="mb-4 text-xl font-semibold text-slate-800">Profile</h1>
      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-6">
        <Field label="Name" value={user.name} />
        <Field label="Email" value={user.email} />
        <Field label="Member since" value={joined} />
        <div className="pt-2">
          <Button variant="secondary" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}
