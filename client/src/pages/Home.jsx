import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { Spinner, useFetch } from '../components/ui.jsx';
import { useAuth } from '../auth.jsx';
import { fmtDate } from '../constants.js';
import { NAVY } from '../components/Layout.jsx';

const Chevron = ({ dir = 'right', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'right' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} />
  </svg>
);

function Panel({ title, to, loading, empty, children }) {
  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <h2 className="border-b-2 pb-0.5 text-lg font-semibold" style={{ color: NAVY, borderColor: NAVY }}>{title}</h2>
        <Link to={to} className="mt-2 flex items-center gap-1 text-xs font-medium" style={{ color: NAVY }}>View More <Chevron size={12} /></Link>
      </div>
      {loading ? <Spinner /> : empty || children}
    </div>
  );
}

const Row = ({ to, title, meta }) => (
  <Link to={to} className="block border-t border-blue-100 py-2 first:border-0 hover:bg-white/60">
    <div className="text-sm font-medium text-slate-800">{title}</div>
    <div className="text-xs text-slate-500">{meta}</div>
  </Link>
);

const StatIcon = ({ children }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

function StatCard({ to, icon, value, title, sub, color, bg }) {
  return (
    <Link to={to} aria-label={`${title}: ${value}. ${sub}`} className="group block rounded-xl border border-slate-200 bg-white px-4 py-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#1e3a8a]/30 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a]">
      <div className={`mx-auto flex h-11 w-11 items-center justify-center rounded-lg ${bg} ${color}`}>{icon}</div>
      <div className="mt-3 text-4xl font-extrabold text-slate-900">{value}</div>
      <div className={`mt-1 text-sm font-semibold ${color}`}>{title}</div>
      <div className="text-xs text-slate-400">{sub}</div>
      <div className={`mt-3 text-xs font-semibold opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 ${color}`}>View →</div>
    </Link>
  );
}

export default function Home() {
  const { user, isStaff } = useAuth();
  const notices = useFetch(() => (user ? api.get('/notices?limit=4') : Promise.resolve(null)), [user?._id]);
  const jobs = useFetch(() => (user ? api.get('/jobs?limit=4') : Promise.resolve(null)), [user?._id]);
  const stats = useFetch(async () => {
    if (!user) return null;
    if (isStaff) {
      const g = await api.get('/grievances/admin/stats');
      return { complaints: g.total, resolved: g.byStatus.find((x) => x._id === 'Resolved')?.count || 0 };
    }
    const [all, done] = await Promise.all([api.get('/grievances?limit=1'), api.get('/grievances?status=Resolved&limit=1')]);
    return { complaints: all.pagination.total, resolved: done.pagination.total };
  }, [user?._id, isStaff]);

  if (isStaff) return <Navigate to="/admin" replace />;

  const n = (v) => (user ? (v ?? 0) : '–');
  const noticeList = notices.data?.data || [];
  const jobList = jobs.data?.data || [];

  return (
    <>

      <section className="bg-blue-50/70 py-10">
        <div className="mx-auto grid max-w-4xl gap-10 px-4 md:grid-cols-2">
          <Panel title="Latest Notices" to="/notices" loading={user && notices.loading}
            empty={!noticeList.length && <p className="text-sm text-slate-600">{user ? 'No notices published yet.' : <>Please <Link to="/login" className="underline">log in</Link> to read notices.</>}</p>}>
            {noticeList.map((x) => <Row key={x._id} to={`/notices/${x._id}`} title={x.title} meta={fmtDate(x.issueDate)} />)}
          </Panel>
          <Panel title="Job Listings" to="/jobs" loading={user && jobs.loading}
            empty={!jobList.length && <p className="text-sm text-slate-600">{user ? 'No open positions right now.' : <>Please <Link to="/login" className="underline">log in</Link> to see job listings.</>}</p>}>
            {jobList.map((x) => <Row key={x._id} to={`/jobs/${x._id}`} title={x.jobTitle} meta={`${x.department} · closes ${fmtDate(x.deadline)}`} />)}
          </Panel>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mx-auto mb-8 w-fit border-b-2 border-red-500 pb-0.5 text-lg font-semibold" style={{ color: NAVY }}>Statistics</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            <StatCard to={isStaff ? '/admin/grievances' : '/grievances'} value={n(stats.data?.complaints)} title="Complaints" sub="Total Filed" color="text-blue-900" bg="bg-blue-50"
              icon={<StatIcon><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></StatIcon>} />
            <StatCard to={isStaff ? '/admin/grievances?status=Resolved' : '/grievances?status=Resolved'} value={n(stats.data?.resolved)} title="Resolved" sub="Complaints Closed" color="text-green-600" bg="bg-green-50"
              icon={<StatIcon><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></StatIcon>} />
            <StatCard to="/jobs" value={n(jobs.data?.pagination?.total)} title="Active Jobs" sub="Open Positions" color="text-orange-500" bg="bg-orange-50"
              icon={<StatIcon><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V5h6v3M3 13h18" /></StatIcon>} />
            <StatCard to="/notices" value={n(notices.data?.pagination?.total)} title="Notices" sub="Published" color="text-purple-600" bg="bg-purple-50"
              icon={<StatIcon><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></StatIcon>} />
          </div>
        </div>
      </section>
    </>
  );
}
