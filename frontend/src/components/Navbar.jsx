import Button from './Button';

export default function Navbar({ user, onLogout, onToggleSidebar }) {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <button
        type="button"
        onClick={onToggleSidebar}
        className="text-slate-500 hover:text-slate-700 md:hidden"
        aria-label="Toggle navigation"
      >
        &#9776;
      </button>
      <div className="flex flex-1 items-center justify-end gap-4">
        {user && <span className="text-sm text-slate-600">{user.name}</span>}
        {onLogout && (
          <Button variant="secondary" onClick={onLogout}>
            Logout
          </Button>
        )}
      </div>
    </header>
  );
}
