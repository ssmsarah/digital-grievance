import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Emblem } from '../components/Layout.jsx';
import { useAuth } from '../auth.jsx';

const Svg = ({ children }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const FEATURES = [
  ['Submit grievances', 'Report a problem with a category, description, photo and a map pin so it reaches the right department.', 'text-[#1e3a8a]', 'bg-blue-50',
    <Svg key="i"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></Svg>],
  ['Track progress', 'Follow every grievance from Pending to In Review to Resolved, with admin remarks at each step.', 'text-green-600', 'bg-green-50',
    <Svg key="i"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></Svg>],
  ['Read notices', 'Official announcements, circulars and alerts in one place, searchable by category.', 'text-purple-600', 'bg-purple-50',
    <Svg key="i"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></Svg>],
  ['Find jobs', 'Browse open government positions, check deadlines and requirements, and save the ones you want.', 'text-orange-500', 'bg-orange-50',
    <Svg key="i"><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V5h6v3M3 13h18" /></Svg>],
];

const STEPS = [
  ['Create an account', 'Sign up for free with your email.'],
  ['Submit your grievance', 'Describe the issue and pin the location.'],
  ['Admin reviews it', 'The right department picks it up and updates the status.'],
  ['Get notified', 'Receive an alert when your case is resolved.'],
];

const VALUES = [
  ['Transparent', 'Every update is recorded in a visible timeline.'],
  ['Accountable', 'Each grievance receives a status and a response.'],
  ['Accessible', 'Available online, on any device, at any time.'],
];

export function About() {
  const { user } = useAuth();
  return (
    <div>
      <section className="relative overflow-hidden rounded-2xl px-6 py-14 text-center text-white sm:px-12" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2b4fb5 60%, #3b66d6 100%)' }}>
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/10" />
        <div className="relative">
          <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-lg"><Emblem size={72} /></div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Government of Nepal · Ministry of Home Affairs</p>
          <h1 className="mx-auto mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">Your voice, on record.</h1>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-blue-100">
            The Digital Grievance and Notice Board System gives every citizen one transparent channel to raise complaints, follow how they are handled, and stay informed about official notices and job openings.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-5xl">
        <h2 className="mx-auto mb-8 w-fit border-b-2 border-red-500 pb-0.5 text-lg font-semibold text-[#1e3a8a]">What You Can Do</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([t, d, color, bg, icon]) => (
            <div key={t} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${bg} ${color}`}>{icon}</div>
              <h3 className="font-semibold text-slate-900">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="-mx-4 mt-14 bg-blue-50/70 px-4 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="mx-auto mb-10 w-fit border-b-2 border-red-500 pb-0.5 text-lg font-semibold text-[#1e3a8a]">How It Works</h2>
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], n) => (
              <li key={t} className="relative text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1e3a8a] text-lg font-bold text-white shadow">{n + 1}</div>
                {n < STEPS.length - 1 && <div className="absolute left-[calc(50%+34px)] top-6 hidden h-px w-[calc(100%-68px)] border-t-2 border-dashed border-[#1e3a8a]/30 lg:block" />}
                <h3 className="mt-4 font-semibold text-slate-900">{t}</h3>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-5xl">
        <h2 className="mx-auto mb-8 w-fit border-b-2 border-red-500 pb-0.5 text-lg font-semibold text-[#1e3a8a]">Our Commitment</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {VALUES.map(([t, d]) => (
            <div key={t} className="rounded-xl border-l-4 border-[#1e3a8a] bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h3 className="font-semibold text-[#1e3a8a]">{t}</h3>
              <p className="mt-1 text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-5xl rounded-2xl bg-[#1e3a8a] px-6 py-10 text-center text-white">
        <h2 className="text-xl font-bold">Have an issue to report?</h2>
        <p className="mt-2 text-sm text-blue-100">It takes only a few minutes to file a grievance and we will keep you updated.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={user ? '/grievances/new' : '/signup'} className="rounded-md bg-white px-6 py-2.5 text-sm font-semibold text-[#1e3a8a] hover:bg-blue-50">{user ? 'Submit a Grievance' : 'Get Started'}</Link>
          <Link to="/faqs" className="rounded-md border border-white/40 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Read the FAQs</Link>
        </div>
      </section>
    </div>
  );
}

const QA = [
  ['Who can use this system?', 'Anyone can view the home page. To read notices and job listings or to file a grievance you need a free citizen account.'],
  ['How do I create an account?', 'Choose Sign up, enter your name, email and a password of at least 8 characters with a letter and a number. Username and phone are optional.'],
  ['How do I submit a grievance?', 'Log in, open Grievances and choose Issue Grievance. Pick a category, write a clear subject and description, set a priority, optionally attach a photo and pin the location on the map, then submit.'],
  ['What photos can I attach?', 'One JPG, PNG or WebP image of up to 4 MB.'],
  ['How do I track my grievance?', 'Open Grievances and choose Track Grievances. Select any grievance to see its status and a timeline of updates from the admin.'],
  ['What do the statuses mean?', 'Pending: received and waiting for review. In Review: the admin team is working on it. Resolved: the issue has been closed. Rejected: it could not be accepted, with remarks explaining why.'],
  ['Can I withdraw a grievance?', 'Yes, but only while it is still Pending. Once review begins, it can no longer be withdrawn.'],
  ['How will I know when something changes?', 'You get a notification, shown by the bell icon in the header. You can choose which kinds of notifications you want on the Notifications page.'],
  ['How do I save a notice or job?', 'Open the notice or job and press Save. Saved items are listed on your Saved page.'],
  ['I forgot my password. What now?', 'Password reset is not available yet in this demo, so please sign up again with a different email if you cannot get back in.'],
];

export function Faqs() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const shown = QA.filter(([x, y]) => !term || x.toLowerCase().includes(term) || y.toLowerCase().includes(term));
  return (
    <div>
      <section className="relative overflow-hidden rounded-2xl px-6 py-12 text-center text-white sm:px-12" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2b4fb5 60%, #3b66d6 100%)' }}>
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/10" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Help Centre</p>
          <h1 className="mt-2 text-3xl font-bold">Frequently Asked Questions</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-blue-100">Quick answers about accounts, grievances, notices and jobs.</p>
          <div className="relative mx-auto mt-6 max-w-md">
            <svg className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions…" aria-label="Search questions"
              className="w-full rounded-full border-0 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 shadow-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/60" />
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-3xl">
        <div className="space-y-3">
          {shown.map(([x, y]) => (
            <details key={x} className="group rounded-xl border border-slate-200 bg-white shadow-sm transition open:border-[#1e3a8a]/40 open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 font-medium text-slate-900 group-open:text-[#1e3a8a]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1e3a8a]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.7M12 17h.01" /></svg>
                </span>
                <span className="flex-1">{x}</span>
                <svg className="shrink-0 text-slate-400 transition group-open:rotate-180" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
              </summary>
              <p className="border-t border-slate-100 px-5 pb-5 pl-[68px] pt-3 text-sm leading-relaxed text-slate-600">{y}</p>
            </details>
          ))}
          {!shown.length && <p className="py-10 text-center text-slate-500">No questions match "{q}".</p>}
        </div>

        <div className="mt-10 rounded-2xl bg-blue-50/70 px-6 py-8 text-center">
          <h2 className="text-lg font-semibold text-[#1e3a8a]">Still need help?</h2>
          <p className="mt-1 text-sm text-slate-600">File a grievance and follow its status on the tracking page.</p>
          <Link to={user ? '/grievances/new' : '/login'} className="mt-4 inline-block rounded-md bg-[#1e3a8a] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16295f]">{user ? 'Submit a Grievance' : 'Log In'}</Link>
        </div>
      </div>
    </div>
  );
}
