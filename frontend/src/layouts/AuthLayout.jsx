import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-bold text-indigo-600">DevTask</h1>
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
