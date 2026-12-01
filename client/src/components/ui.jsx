import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export const Pill = ({ children, className = 'bg-blue-50 text-[#1e3a8a]' }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{children}</span>
);

/** Navy page heading with the underline accent used on Home. */
export const PageTitle = ({ children, center = false, className = '' }) => (
  <h1 className={`mb-6 w-fit border-b-2 border-red-500 pb-0.5 text-xl font-semibold text-[#1e3a8a] ${center ? 'mx-auto' : ''} ${className}`}>{children}</h1>
);

export const Spinner = () => <div className="py-10 text-center text-slate-500">Loading…</div>;

export const ErrorMsg = ({ error }) =>
  error ? <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error.message || String(error)}</div> : null;

export const Card = ({ className = '', ...p }) => <div className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`} {...p} />;

export const btn = {
  primary: 'rounded-md bg-[#1e3a8a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16295f] disabled:opacity-50',
  secondary: 'rounded-md border border-[#1e3a8a]/30 bg-white px-4 py-2 text-sm font-medium text-[#1e3a8a] hover:bg-blue-50 disabled:opacity-50',
  danger: 'rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50',
};
export const inputCls = 'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1e3a8a] focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]';

export function Field({ label, error, children, hint }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function Pager({ pagination, onPage }) {
  // If the last item on the last page was removed, step back to a page that exists.
  const past = Boolean(pagination) && pagination.page > pagination.pages;
  useEffect(() => { if (past) onPage(pagination.pages); }, [past]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;
  return (
    <div className="mt-6 flex items-center justify-center gap-3 text-sm">
      <button className={btn.secondary} disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span className="text-slate-600">Page {page} of {pages}</span>
      <button className={btn.secondary} disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}

/** Route guard. staff=true requires a Staff account. */
export function Protected({ staff = false }) {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to={staff ? '/admin/login' : '/login'} replace state={{ from: pathname + search }} />;
  if (staff && user.userType !== 'Staff') return <Navigate to="/" replace />;
  return <Outlet />;
}

/** Run an async loader and track data/loading/error; re-runs when deps change. */
export function useFetch(fn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn().then((data) => live && setState({ data, loading: false, error: null }))
      .catch((error) => live && setState({ data: null, loading: false, error }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}

export const BackLink = ({ to, children }) => <Link to={to} className="mb-4 inline-block text-sm font-medium text-[#1e3a8a] hover:underline">← {children}</Link>;
