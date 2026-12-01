import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { Card, ErrorMsg, PageTitle, Pager, Pill, Spinner, btn, useFetch } from '../components/ui.jsx';
import { fmtDate, fmtDateTime } from '../constants.js';

const TYPE_COLORS = { grievance: 'bg-blue-100 text-blue-800', notice: 'bg-purple-100 text-purple-800', job: 'bg-green-100 text-green-800' };
const PREFS = [['newNotices', 'New notices'], ['grievanceUpdates', 'Grievance updates'], ['newJobListings', 'New job listings']];

export function Notifications() {
  const nav = useNavigate();
  const [page, setPage] = useState(1);
  const list = useFetch(() => api.get(`/notifications?page=${page}&limit=15`), [page]);
  const prefs = useFetch(() => api.get('/notifications/preferences'), []);
  const [err, setErr] = useState(null);

  const refreshBadge = () => window.dispatchEvent(new Event('notifications:changed'));
  const open = async (n) => {
    if (!n.isRead) await api.patch(`/notifications/${n._id}/read`).then(refreshBadge).catch(() => {});
    if (n.url) nav(n.url);
    else list.reload();
  };
  const readAll = async () => {
    setErr(null);
    try { await api.patch('/notifications/read-all'); refreshBadge(); list.reload(); } catch (x) { setErr(x); }
  };
  const toggle = async (k, val) => {
    try { await api.put('/notifications/preferences', { [k]: val }); prefs.reload(); } catch (x) { setErr(x); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="mb-6 flex items-center justify-between"><PageTitle className="!mb-0">Notifications</PageTitle><button className={btn.secondary} onClick={readAll}>Mark all read</button></div>
        <ErrorMsg error={list.error || err} />
        {list.loading ? <Spinner /> : (
          <Card className="divide-y !p-0">
            {list.data?.data.map((n) => (
              <button key={n._id} onClick={() => open(n)} className={`block w-full px-4 py-3 text-left hover:bg-slate-50 ${n.isRead ? '' : 'bg-blue-50/50'}`}>
                <div className="flex items-center gap-2"><Pill className={TYPE_COLORS[n.type]}>{n.type}</Pill><span className={`text-sm ${n.isRead ? '' : 'font-semibold'}`}>{n.title}</span></div>
                {n.body && <div className="mt-1 text-sm text-slate-600">{n.body}</div>}
                <div className="mt-1 text-xs text-slate-400">{fmtDateTime(n.createdAt)}</div>
              </button>
            ))}
            {list.data?.data.length === 0 && <p className="px-4 py-8 text-center text-slate-500">You're all caught up.</p>}
          </Card>
        )}
        <Pager pagination={list.data?.pagination} onPage={setPage} />
      </div>
      <Card className="h-fit">
        <h2 className="mb-3 font-semibold text-[#1e3a8a]">Preferences</h2>
        {prefs.data && PREFS.map(([k, text]) => (
          <label key={k} className="flex items-center justify-between py-2 text-sm">{text}
            <input type="checkbox" checked={prefs.data.data[k]} onChange={(e) => toggle(k, e.target.checked)} />
          </label>
        ))}
      </Card>
    </div>
  );
}

/** Keyed by tab in the parent, so rows from one tab are never read as the other. */
function SavedList({ tab }) {
  const { data, loading, error } = useFetch(() => api.get(`/saved/${tab}?limit=50`), [tab]);
  const key = tab === 'notices' ? 'notice' : 'job';
  return (
    <>
      <ErrorMsg error={error} />
      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {data?.data.map((r) => (
            <Link key={r[key]._id} to={`/${tab}/${r[key]._id}`} className="block">
              <Card className="hover:shadow-md"><div className="font-medium text-[#1e3a8a]">{r[key].title || r[key].jobTitle}</div><div className="text-xs text-slate-500">Saved {fmtDate(r.savedAt)}</div></Card>
            </Link>
          ))}
          {data?.data.length === 0 && <p className="text-slate-500">Nothing saved yet.</p>}
        </div>
      )}
    </>
  );
}

export function Saved() {
  const [tab, setTab] = useState('notices');
  return (
    <>
      <PageTitle>Saved</PageTitle>
      <div className="mb-4 flex gap-2">
        {['notices', 'jobs'].map((t) => <button key={t} onClick={() => setTab(t)} className={tab === t ? btn.primary : btn.secondary}>{t === 'notices' ? 'Notices' : 'Jobs'}</button>)}
      </div>
      <SavedList key={tab} tab={tab} />
    </>
  );
}
