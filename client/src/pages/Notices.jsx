import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import { BackLink, Card, ErrorMsg, Pager, PageTitle, Pill, Spinner, btn, inputCls, useFetch } from '../components/ui.jsx';
import { NOTICE_CATEGORIES, fmtDate, label } from '../constants.js';

export function Notices() {
  const { isStaff } = useAuth();
  const [f, setF] = useState({ q: '', category: '', page: 1 });
  const [q, setQ] = useState('');
  const { data, loading, error } = useFetch(() => api.get(`/notices${qs({ ...f, limit: 9 })}`), [f.q, f.category, f.page]);
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <PageTitle className="!mb-0">Notices</PageTitle>
        {isStaff && <Link to="/admin/notices" className={btn.primary}>+ Manage / New Notice</Link>}
      </div>
      <form className="mb-6 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); setF({ ...f, q, page: 1 }); }}>
        <input className={`${inputCls} max-w-xs`} placeholder="Search notices…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={`${inputCls} max-w-xs`} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value, page: 1 })}>
          <option value="">All categories</option>
          {NOTICE_CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
        </select>
        <button className={btn.primary}>Search</button>
      </form>
      <ErrorMsg error={error} />
      {loading ? <Spinner /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.data.map((n) => (
            <Link key={n._id} to={`/notices/${n._id}`}>
              <Card className="h-full transition hover:shadow-md">
                {n.image && <img src={n.image} alt="" className="mb-3 h-36 w-full rounded object-cover" />}
                <Pill>{label(n.category)}</Pill>
                <h2 className="mt-2 font-semibold text-[#1e3a8a]">{n.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{n.description}</p>
                <p className="mt-2 text-xs text-slate-500">{fmtDate(n.issueDate)}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
      {!loading && data?.data.length === 0 && <p className="text-slate-500">No notices found.</p>}
      <Pager pagination={data?.pagination} onPage={(page) => setF({ ...f, page })} />
    </>
  );
}

export function SaveButton({ kind, id, saved, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const toggle = async () => {
    setBusy(true); setErr('');
    try { await (saved ? api.del(`/saved/${kind}/${id}`) : api.post(`/saved/${kind}/${id}`)); onChange(!saved); }
    catch (x) { setErr(x.message); }
    finally { setBusy(false); }
  };
  return (
    <div className="shrink-0 text-right">
      <button className={btn.secondary} onClick={toggle} disabled={busy}>{saved ? '★ Saved' : '☆ Save'}</button>
      {err && <p role="alert" className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}

export function NoticeDetail() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(() => api.get(`/notices/${id}`), [id]);
  const [saved, setSaved] = useState(null);
  if (loading) return <Spinner />;
  if (error) return <><BackLink to="/notices">Notices</BackLink><ErrorMsg error={error} /></>;
  const n = data.data;
  return (
    <>
      <BackLink to="/notices">Notices</BackLink>
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div><Pill>{label(n.category)}</Pill><h1 className="mt-2 text-2xl font-bold text-[#1e3a8a]">{n.title}</h1><p className="text-sm text-slate-500">{fmtDate(n.issueDate)}</p></div>
          <SaveButton kind="notices" id={n._id} saved={saved ?? data.isSaved} onChange={setSaved} />
        </div>
        {n.image && <img src={n.image} alt="" className="my-4 max-h-96 rounded" />}
        <p className="mt-4 whitespace-pre-wrap">{n.description}</p>
      </Card>
    </>
  );
}
