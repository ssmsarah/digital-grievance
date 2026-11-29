import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { Card, ErrorMsg, PageTitle, Spinner, useFetch } from '../../components/ui.jsx';
import { STATUSES, fmtDate, label } from '../../constants.js';

const TILE = { Pending: 'text-yellow-700', 'In Review': 'text-blue-700', Resolved: 'text-green-700', Rejected: 'text-red-700' };

const Ico = ({ children }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const LINKS = [
  ['/admin/grievances', 'Manage grievances', <path key="a" d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />],
  ['/admin/grievances?view=requested', 'Awaiting public approval', <g key="b"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></g>],
  ['/admin/notices', 'Manage notices', <g key="c"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></g>],
  ['/admin/jobs', 'Manage jobs', <g key="d"><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V5h6v3M3 13h18" /></g>],
];

export default function Dashboard() {
  const stats = useFetch(() => api.get('/grievances/admin/stats'), []);
  const top = useFetch(() => api.get('/notices/admin/top-viewed'), []);
  const notices = useFetch(() => api.get('/notices?limit=4'), []);
  const jobs = useFetch(() => api.get('/jobs?limit=4'), []);
  if (stats.loading) return <Spinner />;
  const count = (s) => stats.data?.byStatus.find((x) => x._id === s)?.count || 0;
  const max = Math.max(1, ...(stats.data?.byCategory.map((c) => c.count) || [1]));
  return (
    <>
      <PageTitle>Admin Dashboard</PageTitle>
      <ErrorMsg error={stats.error} />
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Card><div className="text-3xl font-bold">{stats.data?.total ?? 0}</div><div className="text-sm text-slate-500">Total</div></Card>
        {STATUSES.map((s) => <Card key={s}><div className={`text-3xl font-bold ${TILE[s]}`}>{count(s)}</div><div className="text-sm text-slate-500">{s}</div></Card>)}
      </div>
      <div className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-50 to-white p-4 text-sm shadow-sm">
        <Link to="/admin/notices?new=1" className="inline-flex items-center gap-2 rounded-full bg-[#1e3a8a] px-5 py-2.5 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#172c6b] hover:shadow-lg">
          <Ico><path d="M12 5v14M5 12h14" /></Ico>New notice
        </Link>
        <span className="mx-1 hidden h-7 w-px bg-slate-300 sm:block" />
        {LINKS.map(([to, t, icon]) => (
          <Link key={to} to={to} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1e3a8a]/40 hover:text-[#1e3a8a] hover:shadow-md">
            <span className="text-[#1e3a8a]"><Ico>{icon}</Ico></span>{t}
          </Link>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold text-[#1e3a8a]">Grievances by category</h2>
          {stats.data?.byCategory.map((c) => (
            <div key={c._id} className="mb-2 text-sm">
              <div className="flex justify-between"><span>{label(c._id)}</span><span>{c.count}</span></div>
              <div className="h-2 rounded bg-slate-100"><div className="h-2 rounded bg-[#1e3a8a]" style={{ width: `${(c.count / max) * 100}%` }} /></div>
            </div>
          ))}
          {stats.data?.byCategory.length === 0 && <p className="text-sm text-slate-500">No grievances yet.</p>}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold text-[#1e3a8a]">Most viewed notices</h2>
          {top.data?.data.map((n) => <div key={n._id} className="flex justify-between border-t py-2 text-sm first:border-0"><span>{n.title}</span><span className="text-slate-500">{n.views} views</span></div>)}
          {top.data?.data.length === 0 && <p className="text-sm text-slate-500">No views yet.</p>}
        </Card>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-[#1e3a8a]">Latest notices</h2><div className="flex items-center gap-3"><Link to="/admin/notices" className="text-xs font-medium text-[#1e3a8a] hover:underline">Manage →</Link><Link to="/admin/notices?new=1" className="rounded-md bg-[#1e3a8a] px-3 py-1 text-xs font-semibold text-white hover:bg-[#172c6b]">+ New notice</Link></div></div>
          {notices.data?.data.map((n) => <div key={n._id} className="border-t py-2 text-sm first:border-0"><div className="font-medium">{n.title}</div><div className="text-xs text-slate-500">{fmtDate(n.issueDate)}</div></div>)}
          {notices.data?.data.length === 0 && <p className="text-sm text-slate-500">No notices published yet.</p>}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-[#1e3a8a]">Job listings</h2><Link to="/admin/jobs" className="text-xs font-medium text-[#1e3a8a] hover:underline">Manage →</Link></div>
          {jobs.data?.data.map((j) => <div key={j._id} className="border-t py-2 text-sm first:border-0"><div className="font-medium">{j.jobTitle}</div><div className="text-xs text-slate-500">{j.department} · closes {fmtDate(j.deadline)}</div></div>)}
          {jobs.data?.data.length === 0 && <p className="text-sm text-slate-500">No open positions right now.</p>}
        </Card>
      </div>
    </>
  );
}
