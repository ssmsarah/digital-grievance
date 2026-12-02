import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { Spinner, useFetch } from '../components/ui.jsx';
import { useAuth } from '../auth.jsx';
import { GRIEVANCE_CATEGORIES, fmtDate, label } from '../constants.js';
import { NAVY } from '../components/Layout.jsx';

const Chevron = ({ dir = 'right', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'right' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} />
  </svg>
);

const LockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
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

/** One line item. Visitors also get a short preview and a hint that the full text needs a login. */
const Row = ({ to, title, meta, preview }) => (
  <Link to={to} className="block border-t border-blue-100 py-2 first:border-0 hover:bg-white/60">
    <div className="text-sm font-medium text-slate-800">{title}</div>
    <div className="text-xs text-slate-500">{meta}</div>
    {preview !== undefined && (
      <>
        {preview && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">{preview}</p>}
        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: NAVY }}><LockIcon />Log in to read more</span>
      </>
    )}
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

const STEPS = [
  ['Create a free account', 'Sign up with your name and email. It takes a minute.'],
  ['Fill in the grievance form', 'Choose a category, describe the problem, add a photo and pin the place on the map.'],
  ['Follow its progress', 'See it move from Pending to In Review to Resolved, with a remark from the office at each step.'],
  ['Get notified', 'The bell icon alerts you whenever your grievance changes.'],
];
const SHOWN_CATEGORIES = GRIEVANCE_CATEGORIES.filter((c) => c !== 'other').slice(0, 10);

/** Shown only to visitors who are not logged in. */
function Intro() {
  return (
    <>
      <section className="px-4 py-14 text-center text-white" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2b4fb5 60%, #3b66d6 100%)' }}>
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Digital Grievance and Notice Board System</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Your voice, on record.</h1>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-blue-100">
            Report a problem to the office, follow how it is handled, and stay informed about official notices and job openings, all in one place.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/grievances/new" className="rounded-md bg-white px-6 py-2.5 text-sm font-semibold text-[#1e3a8a] hover:bg-blue-50">Submit a grievance</Link>
            <Link to="/signup" className="rounded-md border border-white/40 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Create a free account</Link>
          </div>
          <p className="mt-4 text-sm text-blue-100">Already registered? <Link to="/login" className="font-semibold text-white underline">Log in</Link></p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="mx-auto mb-2 w-fit border-b-2 border-red-500 pb-0.5 text-lg font-semibold" style={{ color: NAVY }}>How to submit a grievance</h2>
          <p className="mb-8 text-center text-sm text-slate-600">A free citizen account is needed to submit a grievance and to read full notices and job details.</p>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], n) => (
              <li key={t} className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full text-base font-bold text-white" style={{ backgroundColor: NAVY }}>{n + 1}</div>
                <h3 className="mt-3 font-semibold text-slate-900">{t}</h3>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 text-center">
            <p className="mb-3 text-sm font-medium text-slate-700">You can report issues about</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SHOWN_CATEGORIES.map((c) => <span key={c} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#1e3a8a]">{label(c)}</span>)}
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">and more</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function Home() {
  const { user, isStaff, loading: authLoading } = useAuth();
  const guest = !authLoading && !user;

  // Visitors get short previews from a public endpoint; signed-in users get the full lists.
  const pub = useFetch(() => (guest ? api.get('/public/home') : Promise.resolve(null)), [guest]);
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

  if (authLoading) return <Spinner />;
  if (isStaff) return <Navigate to="/admin" replace />;

  const noticeList = (guest ? pub.data?.notices : notices.data?.data) || [];
  const jobList = (guest ? pub.data?.jobs : jobs.data?.data) || [];
  const totals = guest
    ? { complaints: pub.data?.stats.complaints, resolved: pub.data?.stats.resolved, jobs: pub.data?.stats.jobs, notices: pub.data?.stats.notices }
    : { complaints: stats.data?.complaints, resolved: stats.data?.resolved, jobs: jobs.data?.pagination?.total, notices: notices.data?.pagination?.total };
  const n = (v) => v ?? (guest && pub.loading ? '–' : 0);
  const listLoading = guest ? pub.loading : notices.loading;
  const jobsLoading = guest ? pub.loading : jobs.loading;

  return (
    <>
      {guest && <Intro />}

      <section className="bg-blue-50/70 py-10">
        <div className="mx-auto grid max-w-4xl gap-10 px-4 md:grid-cols-2">
          <Panel title="Latest Notices" to="/notices" loading={listLoading}
            empty={!noticeList.length && <p className="text-sm text-slate-600">No notices published yet.</p>}>
            {noticeList.map((x) => <Row key={x._id} to={`/notices/${x._id}`} title={x.title} meta={fmtDate(x.issueDate)} preview={guest ? x.excerpt : undefined} />)}
          </Panel>
          <Panel title="Job Listings" to="/jobs" loading={jobsLoading}
            empty={!jobList.length && <p className="text-sm text-slate-600">No open positions right now.</p>}>
            {jobList.map((x) => <Row key={x._id} to={`/jobs/${x._id}`} title={x.jobTitle} meta={`${x.department}${x.departmentLocation ? ` · ${x.departmentLocation}` : ''} · closes ${fmtDate(x.deadline)}`} preview={guest ? x.excerpt : undefined} />)}
          </Panel>
        </div>
        {guest && (
          <p className="mx-auto mt-8 max-w-4xl px-4 text-center text-sm text-slate-600">
            To read full notices and job details, <Link to="/login" className="font-semibold underline" style={{ color: NAVY }}>log in</Link> or <Link to="/signup" className="font-semibold underline" style={{ color: NAVY }}>create a free account</Link>.
          </p>
        )}
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mx-auto mb-8 w-fit border-b-2 border-red-500 pb-0.5 text-lg font-semibold" style={{ color: NAVY }}>Statistics</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            <StatCard to="/grievances" value={n(totals.complaints)} title="Complaints" sub="Total Filed" color="text-blue-900" bg="bg-blue-50"
              icon={<StatIcon><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></StatIcon>} />
            <StatCard to="/grievances?status=Resolved" value={n(totals.resolved)} title="Resolved" sub="Complaints Closed" color="text-green-600" bg="bg-green-50"
              icon={<StatIcon><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></StatIcon>} />
            <StatCard to="/jobs" value={n(totals.jobs)} title="Active Jobs" sub="Open Positions" color="text-orange-500" bg="bg-orange-50"
              icon={<StatIcon><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V5h6v3M3 13h18" /></StatIcon>} />
            <StatCard to="/notices" value={n(totals.notices)} title="Notices" sub="Published" color="text-purple-600" bg="bg-purple-50"
              icon={<StatIcon><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></StatIcon>} />
          </div>
        </div>
      </section>
    </>
  );
}
