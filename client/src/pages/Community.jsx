import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import CommunityMap from '../components/CommunityMap.jsx';
import { BackLink, ErrorMsg, Pager, Pill, Spinner, btn, inputCls, useFetch } from '../components/ui.jsx';
import { GRIEVANCE_CATEGORIES, STATUS_COLORS, categoryColor, fmtDay, label } from '../constants.js';

const PeopleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.8.7 3 2.3 3 5.2" /></svg>
);

/** "Me too" button + live supporter count. Keeps its own copy of the numbers so the click feels instant. */
function MeToo({ issue, onChange }) {
  const { user, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const [s, setS] = useState({ supported: issue.supported, count: issue.supportCount });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const click = async () => {
    if (authLoading) return; // still checking who is signed in; do not mistake that for "logged out"
    if (!user) { nav('/login'); return; }
    setBusy(true); setErr(null);
    try {
      const r = await api.post(`/community/${issue._id}/support`);
      setS({ supported: r.supported, count: r.supportCount });
      onChange?.(r);
    } catch (x) { setErr(x); } finally { setBusy(false); }
  };

  let action;
  if (issue.isMine) action = <span className="text-xs font-medium text-slate-500">Your grievance</span>;
  else if (!issue.canSupport && !s.supported) action = <span className="text-xs font-medium text-slate-400">Support closed</span>;
  else action = (
    <button onClick={click} disabled={busy || authLoading} aria-pressed={s.supported}
      className={`rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-60 ${s.supported ? 'bg-[#1e3a8a] text-white hover:bg-[#16295f]' : 'border border-[#1e3a8a] text-[#1e3a8a] hover:bg-blue-50'}`}>
      {s.supported ? '✓ Me too' : 'Me too'}
    </button>
  );
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-sm text-slate-600"><PeopleIcon /><b className="text-slate-900">{s.count}</b> {s.count === 1 ? 'supporter' : 'supporters'}</span>
        {action}
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err.message}</p>}
    </div>
  );
}

export function Community() {
  const nav = useNavigate();
  const [f, setF] = useState({ q: '', category: '', status: '', sort: 'supporters', page: 1 });
  const [q, setQ] = useState('');
  const list = useFetch(() => api.get(`/community${qs({ ...f, limit: 9 })}`), [f.q, f.category, f.status, f.sort, f.page]);
  const map = useFetch(() => api.get('/community/map'), []);

  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900">Community Issues</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">Problems your neighbours have reported. Face the same one? Tap <b>Me too</b> instead of filing it again.</p>

      <div className="mb-2"><CommunityMap points={map.data?.data || []} onOpen={(id) => nav(`/community/${id}`)} /></div>
      <div className="mb-6 flex flex-wrap items-center gap-4 text-xs text-slate-500">
        {[['Pending', '#64748b'], ['In Review', '#2563eb'], ['Resolved', '#16a34a']].map(([t, c]) => (
          <span key={t} className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: c }} />{t}</span>
        ))}
        <span>Bigger dots have more supporters. Locations are approximate.</span>
      </div>

      <form className="mb-6 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); setF({ ...f, q, page: 1 }); }}>
        <input className={`${inputCls} !py-2.5 min-w-[200px] flex-1`} placeholder="Search issues…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Category" className={`${inputCls} !w-auto !py-2.5`} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value, page: 1 })}>
          <option value="">All Categories</option>{GRIEVANCE_CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
        </select>
        <select aria-label="Status" className={`${inputCls} !w-auto !py-2.5`} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value, page: 1 })}>
          <option value="">All Statuses</option><option>Pending</option><option>In Review</option><option>Resolved</option>
        </select>
        <select aria-label="Sort" className={`${inputCls} !w-auto !py-2.5`} value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value, page: 1 })}>
          <option value="supporters">Most supported</option><option value="recent">Newest</option>
        </select>
        <button className={`${btn.primary} px-6`}>Search</button>
      </form>

      <ErrorMsg error={list.error} />
      {list.loading ? <Spinner /> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.data?.data.map((g) => (
            <div key={g._id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap gap-2">
                <Pill className={categoryColor(g.category)}>{label(g.category)}</Pill>
                <Pill className={STATUS_COLORS[g.status]}>{g.status}</Pill>
              </div>
              <Link to={`/community/${g._id}`} className="mt-3 font-semibold text-[#1e3a8a] hover:underline">{g.subject}</Link>
              <p className="mt-1 line-clamp-3 flex-1 text-sm text-slate-600">{g.description}</p>
              <p className="mb-4 mt-3 text-xs text-slate-400">Reported {fmtDay(g.createdAt)}</p>
              <MeToo issue={g} />
            </div>
          ))}
        </div>
      )}
      {!list.loading && list.data?.data.length === 0 && <p className="py-10 text-center text-slate-500">No public issues match yet. Be the first to share one when you file a grievance.</p>}
      <Pager pagination={list.data?.pagination} onPage={(page) => setF({ ...f, page })} />
    </>
  );
}

export function CommunityDetail() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(() => api.get(`/community/${id}`), [id]);
  if (loading) return <Spinner />;
  if (error) return <><BackLink to="/community">Community Issues</BackLink><ErrorMsg error={error} /></>;
  const g = data.data;
  return (
    <>
      <BackLink to="/community">Community Issues</BackLink>
      <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap gap-2">
          <Pill className={categoryColor(g.category)}>{label(g.category)}</Pill>
          <Pill className={STATUS_COLORS[g.status]}>{g.status}</Pill>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-[#1e3a8a]">{g.subject}</h1>
        <p className="text-sm text-slate-500">Reported {fmtDay(g.createdAt)}</p>
        <p className="mt-4 whitespace-pre-wrap text-slate-800">{g.description}</p>
        <div className="mt-6 border-t border-slate-100 pt-4"><MeToo issue={g} /></div>
        <p className="mt-4 text-xs text-slate-400">The reporter's identity and exact location are never shown publicly.</p>
      </div>
    </>
  );
}
