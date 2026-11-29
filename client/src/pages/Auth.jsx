import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Card, ErrorMsg, Field, PageTitle, btn, inputCls } from '../components/ui.jsx';
import { Emblem } from '../components/Layout.jsx';

function useForm(initial) {
  const [v, setV] = useState(initial);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  return [v, set];
}

export function Login({ admin = false }) {
  const { login } = useAuth();
  const nav = useNavigate();
  const from = useLocation().state?.from || (admin ? '/admin' : '/');
  const [v, set] = useForm({ email: '', password: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await login(admin ? '/auth/admin-login' : '/auth/login', v); nav(from, { replace: true }); }
    catch (x) { setErr(x); } finally { setBusy(false); }
  };

  return (
    <Card className="mx-auto max-w-md p-8">
      <div className="mb-2 flex justify-center"><Emblem size={64} /></div>
      <PageTitle center>{admin ? 'Admin Login' : 'Log In'}</PageTitle>
      <ErrorMsg error={err} />
      <form onSubmit={submit}>
        <Field label="Email" error={err?.errors?.email}><input className={inputCls} type="email" required value={v.email} onChange={set('email')} /></Field>
        <Field label="Password" error={err?.errors?.password}><input className={inputCls} type="password" required value={v.password} onChange={set('password')} /></Field>
        <button className={`${btn.primary} w-full`} disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        {admin ? <Link to="/login" className="text-[#1e3a8a] hover:underline">Citizen login</Link>
          : <>No account? <Link to="/signup" className="text-[#1e3a8a] hover:underline">Sign up</Link> · <Link to="/admin/login" className="text-[#1e3a8a] hover:underline">Admin login</Link></>}
      </p>
    </Card>
  );
}

export function Signup() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [v, set] = useForm({ firstName: '', lastName: '', email: '', username: '', phoneNumber: '', password: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const fe = err?.errors || {};

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await login('/auth/signup', v); nav('/', { replace: true }); }
    catch (x) { setErr(x); } finally { setBusy(false); }
  };

  return (
    <Card className="mx-auto max-w-lg p-8">
      <div className="mb-2 flex justify-center"><Emblem size={64} /></div>
      <PageTitle center>Create Your Account</PageTitle>
      <ErrorMsg error={err && !err.errors ? err : null} />
      <form onSubmit={submit}>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="First name" error={fe.firstName}><input className={inputCls} required value={v.firstName} onChange={set('firstName')} /></Field>
          <Field label="Last name" error={fe.lastName}><input className={inputCls} required value={v.lastName} onChange={set('lastName')} /></Field>
        </div>
        <Field label="Email" error={fe.email}><input className={inputCls} type="email" required value={v.email} onChange={set('email')} /></Field>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="Username (optional)" error={fe.username}><input className={inputCls} value={v.username} onChange={set('username')} /></Field>
          <Field label="Phone (optional)" error={fe.phoneNumber}><input className={inputCls} value={v.phoneNumber} onChange={set('phoneNumber')} /></Field>
        </div>
        <Field label="Password" error={fe.password} hint="At least 8 characters, with a letter and a number">
          <input className={inputCls} type="password" required value={v.password} onChange={set('password')} />
        </Field>
        <button className={`${btn.primary} w-full`} disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">Already registered? <Link to="/login" className="text-[#1e3a8a] hover:underline">Log in</Link></p>
    </Card>
  );
}
