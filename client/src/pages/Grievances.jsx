import { useState } from 'react';
import { Link, NavLink, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import LocationPicker from '../components/LocationPicker.jsx';
import { BackLink, Card, ErrorMsg, Field, PageTitle, Pager, Pill, Spinner, btn, inputCls, useFetch } from '../components/ui.jsx';
import { GRIEVANCE_CATEGORIES, PRIORITIES, PRIORITY_COLORS, STATUSES, STATUS_COLORS, PRIVATE_CATEGORIES, PUBLIC_STATUS, categoryColor, fmtDate, fmtDateTime, fmtDay, label, shortId } from '../constants.js';

const SearchIcon = ({ className = '' }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);

function Breadcrumb() {
  return (
    <div className="mb-5 flex items-center gap-2 text-sm">
      <Link to="/grievances" className="flex items-center gap-1 text-slate-500 hover:text-slate-800"><span aria-hidden="true">‹</span> Back</Link>
      <span className="text-slate-300">/</span>
      <PageTitle className="!mb-0 !text-base">Grievances</PageTitle>
    </div>
  );
}

const th = 'px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500';
const act = 'rounded-md px-3 py-1.5 text-xs font-semibold';

/** Shared list table. admin=true calls the admin endpoint, shows the submitter and offers View only. */
export function GrievanceList({ admin = false }) {
  const [params] = useSearchParams(); // e.g. /grievances?status=Resolved from the Home statistics card
  const [f, setF] = useState({ status: STATUSES.includes(params.get('status')) ? params.get('status') : '', category: '', q: '', view: ['requested', 'supporters'].includes(params.get('view')) ? params.get('view') : '', page: 1 });
  const [q, setQ] = useState('');
  const [actionErr, setActionErr] = useState(null);
  const base = admin ? '/grievances/admin/all' : '/grievances';
  const { data, loading, error, reload } = useFetch(() => api.get(`${base}${qs({ status: f.status, category: f.category, q: f.q, page: f.page, limit: 10, publicStatus: f.view === 'requested' ? 'Requested' : '', sort: f.view === 'supporters' ? 'supporters' : '' })}`), [base, f.status, f.category, f.q, f.view, f.page]);
  const prefix = admin ? '/admin/grievances' : '/grievances';
  const cols = admin ? 8 : 7;

  const withdraw = async (g) => {
    if (!window.confirm(`Delete "${g.subject}"? This cannot be undone.`)) return;
    setActionErr(null);
    try { await api.del(`/grievances/${g._id}`); reload(); } catch (x) { setActionErr(x); }
  };

  return (
    <>
      {!admin && <><Breadcrumb /><FormTabs /></>}
      <h1 className="text-2xl font-bold text-slate-900">{admin ? 'All Grievances' : 'Your Grievances'}</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">{admin ? 'Review, filter and respond to every grievance submitted.' : "Search, filter, and follow up on every grievance you've submitted."}</p>
      <ErrorMsg error={error || actionErr} />
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <form className="flex flex-wrap gap-3 p-4" onSubmit={(e) => { e.preventDefault(); setF({ ...f, q, page: 1 }); }}>
          <div className="relative min-w-[200px] flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} !py-2.5 pl-10`} placeholder="Search by subject…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select aria-label="Category" className={`${inputCls} !w-auto !py-2.5`} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value, page: 1 })}>
            <option value="">All Categories</option>{GRIEVANCE_CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
          </select>
          <select aria-label="Status" className={`${inputCls} !w-auto !py-2.5`} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value, page: 1 })}>
            <option value="">All Statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          {admin && (
            <select aria-label="View" className={`${inputCls} !w-auto !py-2.5`} value={f.view} onChange={(e) => setF({ ...f, view: e.target.value, page: 1 })}>
              <option value="">Newest first</option><option value="requested">Awaiting public approval</option><option value="supporters">Most supporters</option>
            </select>
          )}
          <button className={`${btn.primary} px-6`}>Search</button>
        </form>
        <div className="overflow-x-auto border-t border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className={th}>ID</th><th className={th}>Subject</th>{admin && <th className={th}>By</th>}<th className={th}>Category</th>
                <th className={th}>Priority</th><th className={th}>Status</th><th className={th}>Date</th><th className={th}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && <tr><td colSpan={cols} className="px-5 py-10 text-center text-slate-500">Loading…</td></tr>}
              {!loading && data?.data.map((g) => (
                <tr key={g._id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-slate-600">{shortId(g._id)}</td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-800">{g.subject}</div>
                    {PUBLIC_STATUS[g.publicStatus] && (
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                        <Pill className={PUBLIC_STATUS[g.publicStatus][1]}>{PUBLIC_STATUS[g.publicStatus][0]}</Pill>
                        {g.publicStatus === 'Approved' && <span>{g.supportCount} supporter{g.supportCount === 1 ? '' : 's'}</span>}
                      </div>
                    )}
                  </td>
                  {admin && <td className="whitespace-nowrap px-5 py-4 text-slate-600">{g.user?.firstName} {g.user?.lastName}</td>}
                  <td className="px-5 py-4"><Pill className={`whitespace-nowrap ${categoryColor(g.category)}`}>{label(g.category)}</Pill></td>
                  <td className="px-5 py-4"><Pill className={PRIORITY_COLORS[g.priority]}>{g.priority}</Pill></td>
                  <td className="px-5 py-4"><Pill className={STATUS_COLORS[g.status]}>{g.status}</Pill></td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-700">{fmtDay(g.createdAt)}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex gap-2">
                      <Link to={`${prefix}/${g._id}`} className={`${act} bg-blue-50 text-blue-700 hover:bg-blue-100`}>View</Link>
                      {!admin && g.status === 'Pending' && (
                        <>
                          <Link to={`/grievances/${g._id}/edit`} className={`${act} bg-amber-50 text-amber-700 hover:bg-amber-100`}>Edit</Link>
                          <button onClick={() => withdraw(g)} className={`${act} bg-red-50 text-red-600 hover:bg-red-100`}>Delete</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && data?.data.length === 0 && <tr><td colSpan={cols} className="px-5 py-10 text-center text-slate-500">No grievances found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <Pager pagination={data?.pagination} onPage={(page) => setF({ ...f, page })} />
    </>
  );
}

const LABEL = 'mb-1 block text-[13px] font-semibold text-slate-800';
const SECTION = 'mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500';
const FORM_PRIORITIES = PRIORITIES.filter((p) => p !== 'Critical');

function FormTabs() {
  const on = 'bg-white text-[#1e3a8a] shadow-sm';
  const off = 'text-slate-500 hover:text-slate-800';
  const base = 'rounded-md px-5 py-2.5 text-sm font-semibold';
  return (
    <div className="mb-6 inline-flex rounded-lg bg-slate-100 p-1">
      <NavLink to="/grievances/new" className={({ isActive }) => `${base} ${isActive ? on : off}`}>Issue Grievance</NavLink>
      <NavLink to="/grievances" end className={({ isActive }) => `${base} ${isActive ? on : off}`}>Track Grievances</NavLink>
    </div>
  );
}

function Attachment({ file, onFile, error, existing, onRemoveExisting }) {
  const [drag, setDrag] = useState(false);
  const pick = (f) => {
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return onFile(null, 'Only JPG, PNG or WebP images are allowed');
    if (f.size > 5 * 1024 * 1024) return onFile(null, 'Image must be 5 MB or smaller');
    onFile(f, '');
  };
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[13px] font-semibold text-slate-800">Attachments</span>
        <span className="text-xs text-slate-400">{file || existing ? '1 image added' : 'No images added'}</span>
      </div>
      <label onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
        className={`flex cursor-pointer items-center gap-3 rounded-lg border border-dashed px-3 py-3 ${drag ? 'border-[#1e3a8a] bg-blue-50' : 'border-slate-300 bg-white'}`}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
        <div className="text-xs text-slate-500">
          {file ? <span className="font-medium text-slate-800">{file.name}</span> : existing ? <span className="font-medium text-slate-800">Current image (choose another to replace)</span> : <><span className="font-medium text-[#1e3a8a] underline">Browse files</span> or drag images here</>}
          <div className="text-slate-400">JPG, PNG, WEBP · up to 5 MB</div>
        </div>
        {existing && !file && <img src={existing} alt="" className="ml-auto h-10 w-10 rounded object-cover" />}
        {(file || existing) && <button type="button" onClick={(e) => { e.preventDefault(); if (file) onFile(null, ''); else onRemoveExisting(); }} className={`${existing && !file ? '' : 'ml-auto '}text-xs font-medium text-red-600 hover:underline`}>Remove</button>}
        <input type="file" className="hidden" accept="image/jpeg,image/png,image/webp" onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
      </label>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

const parseLoc = (str) => {
  const m = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/.exec(str || '');
  return m ? { lat: Number(m[1]), lng: Number(m[2]), address: '' } : null;
};

export function GrievanceNew() { return <GrievanceForm />; }

export function GrievanceEdit() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(() => api.get(`/grievances/${id}`), [id]);
  if (loading) return <Spinner />;
  if (error) return <><BackLink to="/grievances">Grievances</BackLink><ErrorMsg error={error} /></>;
  if (data.data.status !== 'Pending') return <><BackLink to="/grievances">Grievances</BackLink><ErrorMsg error={new Error('Only pending grievances can be edited.')} /></>;
  return <GrievanceForm initial={data.data} />;
}

function GrievanceForm({ initial }) {
  const edit = Boolean(initial);
  const nav = useNavigate();
  const [v, setV] = useState({
    category: initial?.category || 'other', subject: initial?.subject || '',
    description: initial?.description || '', priority: initial?.priority || 'Low',
  });
  const [loc, setLoc] = useState(() => parseLoc(initial?.locationUrl));
  const [isPublic, setIsPublic] = useState(['Requested', 'Approved'].includes(initial?.publicStatus));
  const isPrivate = PRIVATE_CATEGORIES.includes(v.category);
  const [file, setFile] = useState(null);
  const [keepOld, setKeepOld] = useState(Boolean(initial?.attachment));
  const [fileErr, setFileErr] = useState('');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const fe = err?.errors || {};

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    const fd = new FormData();
    Object.entries(v).forEach(([k, val]) => val && fd.append(k, val));
    if (edit) fd.append('locationUrl', loc ? `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}` : '');
    else if (loc) fd.append('locationUrl', `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`);
    fd.append('makePublic', isPublic && !isPrivate ? 'true' : 'false');
    if (file) fd.append('attachment', file);
    else if (edit && initial.attachment && !keepOld) fd.append('removeAttachment', 'true');
    try {
      const r = edit ? await api.patch(`/grievances/${initial._id}`, fd) : await api.post('/grievances', fd);
      nav(`/grievances/${r.data._id}`);
    } catch (x) { setErr(x); } finally { setBusy(false); }
  };

  return (
    <>
      <Breadcrumb />
      <FormTabs />
      <form onSubmit={submit} className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white px-5 py-6 text-sm shadow-sm sm:px-7">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold text-slate-900">{edit ? 'Edit Grievance' : 'Grievance Form'}</h1>
          <p className="mt-1 text-xs text-slate-500">{edit ? 'Update the details below. You can edit a grievance only while it is Pending.' : "Tell us what's wrong and where, we'll route it to the right department."}</p>
        </div>
        <ErrorMsg error={err && !err.errors ? err : null} />
        <div className="grid gap-10 md:grid-cols-2 md:gap-0">
          <div className="md:border-r md:border-slate-200 md:pr-6">
            <h2 className={SECTION}>Grievance details</h2>
            <label className="mb-3 block"><span className={LABEL}>Category</span>
              <select className={inputCls} required value={v.category} onChange={set('category')}>
                {GRIEVANCE_CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
              </select>
              {fe.category && <span className="mt-1 block text-xs text-red-600">{fe.category}</span>}
            </label>
            <label className="mb-3 block"><span className={LABEL}>Subject</span>
              <input className={inputCls} required maxLength={200} placeholder="A short, clear title" value={v.subject} onChange={set('subject')} />
              {fe.subject && <span className="mt-1 block text-xs text-red-600">{fe.subject}</span>}
            </label>
            <label className="mb-3 block"><span className={LABEL}>Description</span>
              <textarea className={inputCls} rows={3} required placeholder="Describe the issue in detail…" value={v.description} onChange={set('description')} />
              <span className={`mt-1 block text-xs ${fe.description ? 'text-red-600' : 'text-slate-400'}`}>{fe.description || 'At least 20 characters'}</span>
            </label>
            <div className="mb-3">
              <span className={LABEL}>Priority</span>
              <div className="grid grid-cols-3 gap-2">
                {FORM_PRIORITIES.map((p) => (
                  <button key={p} type="button" onClick={() => setV((s) => ({ ...s, priority: p }))} aria-pressed={v.priority === p}
                    className={`rounded-md border py-1.5 text-xs font-semibold ${v.priority === p ? 'border-[#1e3a8a] bg-[#1e3a8a] text-white shadow' : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>{p}</button>
                ))}
              </div>
            </div>
            <label className={`mb-3 flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 ${isPrivate ? 'opacity-60' : 'cursor-pointer'}`}>
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#1e3a8a]" checked={isPublic && !isPrivate} disabled={isPrivate} onChange={(e) => setIsPublic(e.target.checked)} />
              <span>
                <span className="block text-[13px] font-semibold text-slate-800">Show this on the community board</span>
                <span className="block text-xs text-slate-500">
                  {isPrivate ? 'Grievances in this category are always kept private.'
                    : 'Neighbours can tap "Me too" to support it. Your name and exact location are never shown, and an admin approves it before it goes public.'}
                </span>
                {edit && initial.publicStatus === 'Approved' && <span className="mt-1 block text-xs font-medium text-amber-700">Saving changes sends it back for approval.</span>}
              </span>
            </label>
            <Attachment file={file} error={fileErr} existing={keepOld ? initial?.attachment : null} onRemoveExisting={() => setKeepOld(false)} onFile={(f, m) => { setFile(f); setFileErr(m); }} />
          </div>
          <div className="md:pl-6">
            <h2 className={SECTION}>Pin the location</h2>
            <LocationPicker value={loc} onChange={setLoc} />
            {fe.locationUrl && <p className="mt-1 text-xs text-red-600">{fe.locationUrl}</p>}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Link to={edit ? `/grievances/${initial._id}` : '/grievances'} className={btn.secondary}>Cancel</Link>
          <button className={btn.primary} disabled={busy}>{busy ? (edit ? 'Saving…' : 'Submitting…') : (edit ? 'Save Changes' : 'Submit Grievance')}</button>
        </div>
      </form>
    </>
  );
}

export function GrievanceDetail({ admin = false }) {
  const { id } = useParams();
  const { isStaff } = useAuth();
  const nav = useNavigate();
  const { data, loading, error, reload } = useFetch(() => api.get(`/grievances/${id}`), [id]);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const back = admin ? '/admin/grievances' : '/grievances';

  if (loading) return <Spinner />;
  if (error) return <><BackLink to={back}>Back</BackLink><ErrorMsg error={error} /></>;
  const g = data.data;
  const f = form || { status: g.status, priority: g.priority, remarks: '' };

  const update = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await api.patch(`/grievances/${id}/status`, f); setForm(null); reload(); }
    catch (x) { setErr(x); } finally { setBusy(false); }
  };
  const decide = async (decision) => {
    setErr(null);
    try { await api.patch(`/grievances/${id}/public`, { decision }); reload(); } catch (x) { setErr(x); }
  };
  const withdraw = async () => {
    if (!window.confirm('Withdraw this grievance?')) return;
    try { await api.del(`/grievances/${id}`); nav('/grievances'); } catch (x) { setErr(x); }
  };

  return (
    <>
      <BackLink to={back}>Grievances</BackLink>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <Pill className={STATUS_COLORS[g.status]}>{g.status}</Pill><Pill className={PRIORITY_COLORS[g.priority]}>{g.priority}</Pill><Pill>{label(g.category)}</Pill>
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#1e3a8a]">{g.subject}</h1>
          <p className="text-sm text-slate-500">Submitted {fmtDateTime(g.createdAt)}{g.user?.firstName && ` by ${g.user.firstName} ${g.user.lastName} (${g.user.email})`}</p>
          <p className="mt-4 whitespace-pre-wrap">{g.description}</p>
          {g.locationUrl && <p className="mt-3 text-sm">Location: <a className="text-[#1e3a8a] hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${encodeURIComponent(g.locationUrl)}`}>{g.locationUrl}</a></p>}
          {g.attachment && <img src={g.attachment} alt="Attachment" className="mt-4 max-h-96 rounded border" />}
          {g.resolutionNote && <div className="mt-4 rounded-md bg-slate-50 p-3 text-sm"><b>Admin note:</b> {g.resolutionNote}</div>}
          {!isStaff && <div className="mt-4"><ErrorMsg error={err} /></div>}
          {!isStaff && g.status === 'Pending' && <button className={`${btn.danger} mt-4`} onClick={withdraw}>Withdraw</button>}
        </Card>
        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 font-semibold text-[#1e3a8a]">Timeline</h2>
            <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
              {data.history.map((h) => (
                <li key={h._id}>
                  <Pill className={STATUS_COLORS[h.status]}>{h.status}</Pill>
                  <div className="text-xs text-slate-500">{fmtDateTime(h.updatedAt)}</div>
                  {h.remarks && <div className="text-sm">{h.remarks}</div>}
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold text-[#1e3a8a]">Community board</h2>
            {PUBLIC_STATUS[g.publicStatus] ? (
              <>
                <div className="flex items-center gap-2 text-sm"><Pill className={PUBLIC_STATUS[g.publicStatus][1]}>{PUBLIC_STATUS[g.publicStatus][0]}</Pill>
                  {g.publicStatus === 'Approved' && <span className="text-slate-600">{g.supportCount} supporter{g.supportCount === 1 ? '' : 's'}</span>}</div>
                {g.publicStatus === 'Approved' && <Link to={`/community/${g._id}`} className="mt-2 inline-block text-sm font-medium text-[#1e3a8a] hover:underline">View public page</Link>}
                {isStaff && (
                  <div className="mt-3 flex gap-2">
                    {g.publicStatus !== 'Approved' && <button className={btn.primary} onClick={() => decide('Approved')}>Approve</button>}
                    {g.publicStatus !== 'Declined' && <button className={btn.secondary} onClick={() => decide('Declined')}>Decline</button>}
                  </div>
                )}
              </>
            ) : <p className="text-sm text-slate-500">Private. The citizen did not ask to share this publicly.</p>}
          </Card>
          {isStaff && (
            <Card>
              <h2 className="mb-3 font-semibold text-[#1e3a8a]">Update</h2>
              <ErrorMsg error={err} />
              <form onSubmit={update}>
                <Field label="Status"><select className={inputCls} value={f.status} onChange={(e) => setForm({ ...f, status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
                <Field label="Priority"><select className={inputCls} value={f.priority} onChange={(e) => setForm({ ...f, priority: e.target.value })}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select></Field>
                <Field label="Remarks (sent to citizen)"><textarea className={inputCls} rows={3} value={f.remarks} onChange={(e) => setForm({ ...f, remarks: e.target.value })} /></Field>
                <button className={btn.primary} disabled={busy}>{busy ? 'Saving…' : 'Save update'}</button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
