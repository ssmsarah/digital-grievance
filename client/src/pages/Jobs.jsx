import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import { BackLink, Card, ErrorMsg, Pager, PageTitle, Pill, Spinner, btn, inputCls, useFetch, } from '../components/ui.jsx';
import { STATUS_COLORS, fmtDate } from '../constants.js';
import { SaveButton } from './Notices.jsx';

export function Jobs() {
  const { isStaff } = useAuth();
  const [f, setF] = useState({ q: '', page: 1 });
  const [q, setQ] = useState('');
  const { data, loading, error } = useFetch(() => api.get(`/jobs${qs({ ...f, limit: 10 })}`), [f.q, f.page]);
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <PageTitle className="!mb-0">Job Listings</PageTitle>
        {isStaff && <Link to="/admin/jobs" className={btn.primary}>+ Manage / New Listing</Link>}
      </div>
      <form className="mb-6 flex gap-3" onSubmit={(e) => { e.preventDefault(); setF({ q, page: 1 }); }}>
        <input className={`${inputCls} max-w-xs`} placeholder="Search title or department…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className={btn.primary}>Search</button>
      </form>
      <ErrorMsg error={error} />
      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {data?.data.map((j) => (
            <Link key={j._id} to={`/jobs/${j._id}`} className="block">
              <Card className="transition hover:shadow-md">
                <div className="flex items-center justify-between"><h2 className="font-semibold text-[#1e3a8a]">{j.jobTitle}</h2><Pill className={STATUS_COLORS[j.status]}>{j.status}</Pill></div>
                <p className="text-sm text-slate-600">{j.department}{j.departmentLocation && ` · ${j.departmentLocation}`}</p>
                <p className="mt-1 text-xs text-slate-500">Deadline: {fmtDate(j.deadline)}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
      {!loading && data?.data.length === 0 && <p className="text-slate-500">No open positions.</p>}
      <Pager pagination={data?.pagination} onPage={(page) => setF({ ...f, page })} />
    </>
  );
}

const Fact = ({ k, v, accent }) => (v ? (
  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
    <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{k}</dt>
    <dd className={`mt-0.5 text-sm font-semibold ${accent ? 'text-red-600' : 'text-slate-900'}`}>{v}</dd>
  </div>
) : null);

const Section = ({ title, children }) => (
  <section className="mt-7">
    <h2 className="mb-2 border-l-4 border-[#1e3a8a] pl-3 text-base font-semibold text-[#1e3a8a]">{title}</h2>
    {children}
  </section>
);

export function JobDetail() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(() => api.get(`/jobs/${id}`), [id]);
  const [saved, setSaved] = useState(null);
  if (loading) return <Spinner />;
  if (error) return <><BackLink to="/jobs">Jobs</BackLink><ErrorMsg error={error} /></>;
  const j = data.data;
  const reqs = (j.jobRequirements || '').split(/\r?\n/).map((x) => x.replace(/^[\s\-•*]+/, '').trim()).filter(Boolean);
  const files = [j.attachment1, j.attachment2].filter(Boolean);
  return (
    <div className="mx-auto max-w-4xl">
      <BackLink to="/jobs">Jobs</BackLink>
      <Card className="!p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-white px-6 py-6 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Pill className={STATUS_COLORS[j.status]}>{j.status}</Pill>
              <h1 className="mt-3 text-2xl font-bold text-[#1e3a8a] sm:text-3xl">{j.jobTitle}</h1>
              <p className="mt-1 text-slate-600">{j.department}{j.departmentLocation && ` · ${j.departmentLocation}`}</p>
            </div>
            <SaveButton kind="jobs" id={j._id} saved={saved ?? data.isSaved} onChange={setSaved} />
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Fact k="Posted" v={fmtDate(j.issueDate)} />
            <Fact k="Deadline" v={fmtDate(j.deadline)} accent />
            <Fact k="Age" v={j.ageRequirement} />
            <Fact k="Location" v={j.departmentLocation} />
          </dl>
        </div>

        <div className="px-6 pb-8 sm:px-8">
          <Section title="Description"><p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{j.jobDescription}</p></Section>
          {reqs.length > 0 && (
            <Section title="Requirements">
              <ul className="space-y-1.5">
                {reqs.map((r, n) => (
                  <li key={n} className="flex gap-2 text-sm text-slate-700">
                    <svg className="mt-0.5 shrink-0 text-green-600" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {(j.contactInformation || j.contactEmail) && (
            <Section title="How to apply">
              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-sm text-slate-700">
                {j.contactInformation && <p className="whitespace-pre-wrap">{j.contactInformation}</p>}
                {j.contactEmail && <p className={j.contactInformation ? 'mt-2' : ''}>Email: <a href={`mailto:${j.contactEmail}`} className="font-semibold text-[#1e3a8a] hover:underline">{j.contactEmail}</a></p>}
              </div>
            </Section>
          )}
          {files.length > 0 && (
            <Section title="Attachments">
              <div className="flex flex-wrap gap-3">
                {files.map((a, i) => <a key={a} href={a} target="_blank" rel="noreferrer" className={btn.secondary}>📎 Attachment {i + 1}</a>)}
              </div>
            </Section>
          )}
        </div>
      </Card>
    </div>
  );
}
