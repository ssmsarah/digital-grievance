import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Card, ErrorMsg, Field, PageTitle, Pill, btn, inputCls } from '../components/ui.jsx';
import { fmtDate, toInputDate } from '../constants.js';

const Notice = ({ ok, children }) => (children ? <div className={`mb-4 rounded-md border px-3 py-2 text-sm ${ok ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700'}`}>{children}</div> : null);

function Details() {
  const { user, setUser } = useAuth();
  const [v, setV] = useState({
    firstName: user.firstName || '', lastName: user.lastName || '', phoneNumber: user.phoneNumber || '',
    dob: toInputDate(user.dob), gender: user.gender || '', address: user.address || '', municipality: user.municipality || '',
  });
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const fe = err?.errors || {};
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null); setOk('');
    try { const r = await api.patch('/auth/me', v); setUser(r.user); setOk('Profile updated.'); }
    catch (x) { setErr(x); } finally { setBusy(false); }
  };

  return (
    <Card>
      <h2 className="mb-4 font-semibold text-[#1e3a8a]">Personal details</h2>
      <ErrorMsg error={err && !err.errors ? err : null} />
      <Notice ok>{ok}</Notice>
      <form onSubmit={submit}>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="First name" error={fe.firstName}><input className={inputCls} required value={v.firstName} onChange={set('firstName')} /></Field>
          <Field label="Last name" error={fe.lastName}><input className={inputCls} required value={v.lastName} onChange={set('lastName')} /></Field>
          <Field label="Phone" error={fe.phoneNumber}><input className={inputCls} value={v.phoneNumber} onChange={set('phoneNumber')} /></Field>
          <Field label="Date of birth" error={fe.dob}><input className={inputCls} type="date" value={v.dob} onChange={set('dob')} /></Field>
          <Field label="Gender" error={fe.gender}>
            <select className={inputCls} value={v.gender} onChange={set('gender')}>
              <option value="">Not specified</option><option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
            </select>
          </Field>
          <Field label="Municipality" error={fe.municipality}><input className={inputCls} value={v.municipality} onChange={set('municipality')} /></Field>
        </div>
        <Field label="Address" error={fe.address}><input className={inputCls} value={v.address} onChange={set('address')} /></Field>
        <button className={btn.primary} disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
    </Card>
  );
}

function Password() {
  const [v, setV] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const fe = err?.errors || {};
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setOk('');
    if (v.newPassword !== v.confirm) { setErr({ errors: { confirm: 'Passwords do not match' } }); return; }
    setBusy(true); setErr(null);
    try {
      await api.post('/auth/change-password', { currentPassword: v.currentPassword, newPassword: v.newPassword });
      setV({ currentPassword: '', newPassword: '', confirm: '' }); setOk('Password changed.');
    } catch (x) { setErr(x); } finally { setBusy(false); }
  };

  return (
    <Card>
      <h2 className="mb-4 font-semibold text-[#1e3a8a]">Change password</h2>
      <ErrorMsg error={err && !err.errors ? err : null} />
      <Notice ok>{ok}</Notice>
      <form onSubmit={submit}>
        <Field label="Current password" error={fe.currentPassword}><input className={inputCls} type="password" required autoComplete="current-password" value={v.currentPassword} onChange={set('currentPassword')} /></Field>
        <Field label="New password" error={fe.newPassword} hint="At least 8 characters, with a letter and a number"><input className={inputCls} type="password" required autoComplete="new-password" value={v.newPassword} onChange={set('newPassword')} /></Field>
        <Field label="Confirm new password" error={fe.confirm}><input className={inputCls} type="password" required autoComplete="new-password" value={v.confirm} onChange={set('confirm')} /></Field>
        <button className={btn.primary} disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
      </form>
    </Card>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle>My Profile</PageTitle>
      <Card className="mb-6 flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#1e3a8a] text-xl font-bold text-white">{initials}</div>
        <div className="min-w-0">
          <div className="truncate text-lg font-semibold text-slate-900">{user.firstName} {user.lastName}</div>
          <div className="truncate text-sm text-slate-600">{user.email}{user.username && ` · @${user.username}`}</div>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500"><Pill>{user.userType === 'Staff' ? 'Admin' : user.userType}</Pill>Member since {fmtDate(user.dateJoined)}</div>
        </div>
      </Card>
      <div className="space-y-6"><Details /><Password /></div>
    </div>
  );
}
