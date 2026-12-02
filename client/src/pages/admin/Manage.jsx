import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, qs } from '../../api.js';
import { Card, ErrorMsg, Field, PageTitle, Pager, Pill, Spinner, btn, inputCls, useFetch } from '../../components/ui.jsx';
import { NOTICE_CATEGORIES, STATUS_COLORS, fmtDate, label, toInputDate } from '../../constants.js';

/** Build a FormData from a values object + optional files. Blanks are skipped unless keepBlank (so a field can be emptied). */
const toFormData = (v, files = {}, { keepBlank = false } = {}) => {
  const fd = new FormData();
  Object.entries(v).forEach(([k, val]) => { if (val != null && (keepBlank || val !== '')) fd.append(k, val); });
  Object.entries(files).forEach(([k, f]) => f && fd.append(k, f));
  return fd;
};

function useSave(endpoint, editing, done) {
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async (fd) => {
    setBusy(true); setErr(null);
    try { await (editing ? api.put(`${endpoint}/${editing}`, fd) : api.post(endpoint, fd)); done(); }
    catch (x) { setErr(x); } finally { setBusy(false); }
  };
  return { err, busy, save, fe: err?.errors || {} };
}

const remove = async (endpoint, id, reload, setErr) => {
  if (!window.confirm('Delete permanently?')) return;
  try { await api.del(`${endpoint}/${id}`); reload(); } catch (x) { setErr(x); }
};

/* ---------------- Notices ---------------- */
function NoticeForm({ item, onDone, onCancel }) {
  const [v, setV] = useState({ title: item?.title || '', description: item?.description || '', category: item?.category || 'general', issueDate: toInputDate(item?.issueDate) });
  const [file, setFile] = useState(null);
  const { err, busy, save, fe } = useSave('/notices', item?._id, onDone);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  return (
    <Card className="mb-6">
      <h2 className="mb-3 font-semibold text-[#1e3a8a]">{item ? 'Edit notice' : 'New notice'}</h2>
      <ErrorMsg error={err && !err.errors ? err : null} />
      <form onSubmit={(e) => { e.preventDefault(); save(toFormData(v, { image: file })); }}>
        <Field label="Title" error={fe.title}><input className={inputCls} required value={v.title} onChange={set('title')} /></Field>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="Category" error={fe.category}><select className={inputCls} value={v.category} onChange={set('category')}>{NOTICE_CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select></Field>
          <Field label="Issue date" error={fe.issueDate}><input type="date" className={inputCls} value={v.issueDate} onChange={set('issueDate')} /></Field>
        </div>
        <Field label="Description" error={fe.description}><textarea rows={5} className={inputCls} required value={v.description} onChange={set('description')} /></Field>
        <Field label={item?.image ? 'Replace image (optional)' : 'Image (optional)'}><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} /></Field>
        <div className="flex gap-2"><button className={btn.primary} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className={btn.secondary} onClick={onCancel}>Cancel</button></div>
      </form>
    </Card>
  );
}

export function ManageNotices() {
  const [page, setPage] = useState(1);
  const [params] = useSearchParams();
  const [form, setForm] = useState(params.get('new') ? {} : null); // null | {} (new) | notice (edit)
  const [err, setErr] = useState(null);
  const { data, loading, error, reload } = useFetch(() => api.get(`/notices${qs({ page, limit: 10 })}`), [page]);
  const done = () => { setForm(null); reload(); };
  return (
    <>
      <div className="mb-6 flex items-center justify-between"><PageTitle className="!mb-0">Manage Notices</PageTitle>{!form && <button className={btn.primary} onClick={() => setForm({})}>+ New notice</button>}</div>
      <ErrorMsg error={error || err} />
      {form && <NoticeForm key={form._id || 'new'} item={form._id ? form : null} onDone={done} onCancel={() => setForm(null)} />}
      {loading ? <Spinner /> : (
        <Card className="divide-y !p-0">
          {data?.data.map((n) => (
            <div key={n._id} className="flex items-center justify-between gap-3 px-4 py-3">
              <Link to={`/notices/${n._id}`} className="min-w-0 flex-1 rounded transition hover:text-[#1e3a8a]"><div className="font-medium">{n.title}</div><div className="text-xs text-slate-500"><Pill>{label(n.category)}</Pill> {fmtDate(n.issueDate)}</div></Link>
              <div className="flex gap-2"><button className={btn.secondary} onClick={() => setForm(n)}>Edit</button><button className={btn.danger} onClick={() => remove('/notices', n._id, reload, setErr)}>Delete</button></div>
            </div>
          ))}
          {data?.data.length === 0 && <p className="px-4 py-8 text-center text-slate-500">No notices.</p>}
        </Card>
      )}
      <Pager pagination={data?.pagination} onPage={setPage} />
    </>
  );
}

/* ---------------- Jobs ---------------- */
function JobForm({ item, onDone, onCancel }) {
  const [v, setV] = useState({
    jobTitle: item?.jobTitle || '', department: item?.department || '', departmentLocation: item?.departmentLocation || '',
    deadline: toInputDate(item?.deadline), jobDescription: item?.jobDescription || '', ageRequirement: item?.ageRequirement || '',
    jobRequirements: item?.jobRequirements || '', contactInformation: item?.contactInformation || '', contactEmail: item?.contactEmail || '',
    isActive: item ? String(item.isActive) : 'true',
  });
  const [f1, setF1] = useState(null);
  const [f2, setF2] = useState(null);
  const { err, busy, save, fe } = useSave('/jobs', item?._id, onDone);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const text = (k, lbl, extra = {}) => <Field label={lbl} error={fe[k]}><input className={inputCls} value={v[k]} onChange={set(k)} {...extra} /></Field>;
  return (
    <Card className="mb-6">
      <h2 className="mb-3 font-semibold text-[#1e3a8a]">{item ? 'Edit job listing' : 'New job listing'}</h2>
      <ErrorMsg error={err && !err.errors ? err : null} />
      <form onSubmit={(e) => { e.preventDefault(); save(toFormData(v, { attachment1: f1, attachment2: f2 }, { keepBlank: true })); }}>
        <div className="grid gap-x-4 sm:grid-cols-2">
          {text('jobTitle', 'Job title', { required: true })}{text('department', 'Department', { required: true })}
          {text('departmentLocation', 'Location')}{text('deadline', 'Deadline', { type: 'date', required: true })}
          {text('ageRequirement', 'Age requirement')}{text('contactEmail', 'Contact email', { type: 'email' })}
        </div>
        <Field label="Description" error={fe.jobDescription}><textarea rows={4} className={inputCls} required value={v.jobDescription} onChange={set('jobDescription')} /></Field>
        <Field label="Requirements"><textarea rows={3} className={inputCls} value={v.jobRequirements} onChange={set('jobRequirements')} /></Field>
        {text('contactInformation', 'Contact information')}
        {item && <Field label="Visibility"><select className={inputCls} value={v.isActive} onChange={set('isActive')}><option value="true">Open</option><option value="false">Closed</option></select></Field>}
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="Attachment 1" hint="PDF, Word or image, up to 2 MB each"><input type="file" onChange={(e) => setF1(e.target.files[0] || null)} /></Field>
          <Field label="Attachment 2"><input type="file" onChange={(e) => setF2(e.target.files[0] || null)} /></Field>
        </div>
        <div className="flex gap-2"><button className={btn.primary} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className={btn.secondary} onClick={onCancel}>Cancel</button></div>
      </form>
    </Card>
  );
}

export function ManageJobs() {
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState(null);
  const { data, loading, error, reload } = useFetch(() => api.get(`/jobs${qs({ page, limit: 10 })}`), [page]);
  const done = () => { setForm(null); reload(); };
  return (
    <>
      <div className="mb-6 flex items-center justify-between"><PageTitle className="!mb-0">Manage Job Listings</PageTitle>{!form && <button className={btn.primary} onClick={() => setForm({})}>+ New listing</button>}</div>
      <ErrorMsg error={error || err} />
      {form && <JobForm key={form._id || 'new'} item={form._id ? form : null} onDone={done} onCancel={() => setForm(null)} />}
      {loading ? <Spinner /> : (
        <Card className="divide-y !p-0">
          {data?.data.map((j) => (
            <div key={j._id} className="flex items-center justify-between gap-3 px-4 py-3">
              <Link to={`/jobs/${j._id}`} className="min-w-0 flex-1 rounded transition hover:text-[#1e3a8a]"><div className="font-medium">{j.jobTitle} <Pill className={STATUS_COLORS[j.status]}>{j.status}</Pill></div><div className="text-xs text-slate-500">{j.department} · deadline {fmtDate(j.deadline)}</div></Link>
              <div className="flex gap-2"><button className={btn.secondary} onClick={() => setForm(j)}>Edit</button><button className={btn.danger} onClick={() => remove('/jobs', j._id, reload, setErr)}>Delete</button></div>
            </div>
          ))}
          {data?.data.length === 0 && <p className="px-4 py-8 text-center text-slate-500">No listings.</p>}
        </Card>
      )}
      <Pager pagination={data?.pagination} onPage={setPage} />
    </>
  );
}

/* ---------------- Carousel ---------------- */
export function ManageCarousel() {
  const { data, loading, error, reload } = useFetch(() => api.get('/carousel/admin'), []);
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const add = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await api.post('/carousel', toFormData({ caption, order: data?.data.length || 0 }, { image: file })); setFile(null); setCaption(''); e.target.reset(); reload(); }
    catch (x) { setErr(x); } finally { setBusy(false); }
  };
  const patch = (id, body) => api.patch(`/carousel/${id}`, body).then(reload).catch(setErr);

  return (
    <>
      <PageTitle>Home Carousel</PageTitle>
      <ErrorMsg error={error || err} />
      <Card className="mb-6">
        <form onSubmit={add} className="flex flex-wrap items-end gap-3">
          <Field label="Image"><input type="file" required accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} /></Field>
          <Field label="Caption"><input className={inputCls} value={caption} onChange={(e) => setCaption(e.target.value)} /></Field>
          <div className="mb-4"><button className={btn.primary} disabled={busy || !file}>{busy ? 'Uploading…' : 'Add slide'}</button></div>
        </form>
      </Card>
      {loading ? <Spinner /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.data.map((s) => (
            <Card key={s._id} className={s.isActive ? '' : 'opacity-60'}>
              <img src={s.image} alt="" className="h-36 w-full rounded object-cover" />
              <p className="mt-2 text-sm">{s.caption || <i className="text-slate-400">No caption</i>}</p>
              <div className="mt-3 flex items-center gap-2">
                <label className="flex items-center gap-1 text-xs">Order <input type="number" className="w-14 rounded border px-1 py-0.5" defaultValue={s.order} onBlur={(e) => +e.target.value !== s.order && patch(s._id, { order: +e.target.value })} /></label>
                <button className={btn.secondary} onClick={() => patch(s._id, { isActive: !s.isActive })}>{s.isActive ? 'Hide' : 'Show'}</button>
                <button className={btn.danger} onClick={() => remove('/carousel', s._id, reload, setErr)}>Delete</button>
              </div>
            </Card>
          ))}
          {data?.data.length === 0 && <p className="text-slate-500">No slides yet.</p>}
        </div>
      )}
    </>
  );
}
