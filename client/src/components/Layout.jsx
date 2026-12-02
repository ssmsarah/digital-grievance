import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { api } from '../api.js';

export const NAVY = '#1e3a8a';

/** National emblem (client/public/emblem.png). */
export function Emblem({ size = 44 }) {
  return <img src="/emblem.png" alt="Emblem of Nepal" height={size} style={{ height: size, width: 'auto' }} />;
}

const Icon = ({ d, size = 22, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children || <path d={d} />}
  </svg>
);
export const BellIcon = (p) => <Icon {...p}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></Icon>;
export const UserIcon = (p) => <Icon {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></Icon>;
export const MenuIcon = (p) => <Icon {...p}><path d="M3 6h18M3 12h18M3 18h18" /></Icon>;
export const PinIcon = (p) => <Icon {...p}><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" /><circle cx="12" cy="10" r="3" /></Icon>;
export const MailIcon = (p) => <Icon {...p}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></Icon>;
export const PhoneIcon = (p) => <Icon {...p}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></Icon>;

const tabCls = ({ isActive }) => `px-4 py-2 text-sm font-semibold text-white ${isActive ? 'bg-[#16295f]' : 'hover:bg-white/10'}`;

const HomeIcon = (p) => <Icon {...p}><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /></Icon>;
const DocIcon = (p) => <Icon {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></Icon>;
const BriefIcon = (p) => <Icon {...p}><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V5h6v3M3 13h18" /></Icon>;
const InfoIcon = (p) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Icon>;
const PeopleIcon = (p) => <Icon {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.8.7 3 2.3 3 5.2" /></Icon>;
const StarIcon = (p) => <Icon {...p}><path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.4l-5.6 3 1.1-6.3L3 9.7l6.2-.9z" /></Icon>;
const CodeIcon = (p) => <Icon {...p}><path d="m16 18 6-6-6-6M8 6l-6 6 6 6" /></Icon>;
const CloseIcon = (p) => <Icon {...p}><path d="M6 6l12 12M18 6 6 18" /></Icon>;

/** Right-hand slide-in menu with a dimmed backdrop. */
function Drawer({ open, onClose }) {
  const { user, logout, isStaff } = useAuth();
  const nav = useNavigate();
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items = isStaff ? [
    ['/admin', 'Dashboard', HomeIcon],
    ['/admin/grievances', 'Manage Grievances', DocIcon],
    ['/admin/notices', 'Manage Notices', BellIcon],
    ['/admin/jobs', 'Manage Jobs', BriefIcon],
    ['/community', 'Community Board', PeopleIcon],
  ] : [
    ['/', 'Home', HomeIcon],
    ['/notices', 'Notices', BellIcon],
    ['/grievances', 'Grievances', DocIcon],
    ['/jobs', 'Job Listings', BriefIcon],
    ['/community', 'Community', PeopleIcon],
    ...(user ? [['/saved', 'Saved', StarIcon]] : []),
    ['/about', 'About Us', InfoIcon],
  ];
  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 z-40 bg-black/50 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
      <aside aria-hidden={!open} inert={!open} className={`fixed right-0 top-0 z-50 flex h-full w-72 flex-col px-6 pb-6 pt-5 text-white transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`} style={{ backgroundColor: '#1f3d8f' }}>
        <button onClick={onClose} aria-label="Close menu" className="ml-auto"><CloseIcon size={22} /></button>
        {user && (
          <div className="mt-6 flex items-center gap-3 rounded-lg bg-white/10 p-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[#1f3d8f]">
              {`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-blue-200">Signed in as</div>
              <div className="truncate text-sm font-semibold">{user.firstName} {user.lastName}</div>
              <div className="truncate text-[11px] text-blue-100">{user.email}</div>
              <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${isStaff ? 'bg-amber-300 text-amber-950' : 'bg-white/20 text-white'}`}>{isStaff ? 'Admin' : 'Citizen'}</span>
            </div>
          </div>
        )}
        <nav className={user ? 'mt-6' : 'mt-24'}>
          {items.map(([to, text, Ico]) => (
            <Link key={text} to={to} onClick={onClose} className="flex items-center gap-3 border-b border-white/20 py-3 text-sm font-semibold hover:bg-white/10">
              <Ico size={16} />{text}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          {user ? (
            <>
              <Link to="/profile" onClick={onClose} className="block rounded-md bg-white py-2.5 text-center text-sm font-medium text-[#1f3d8f]">My Profile</Link>
              <button onClick={async () => { onClose(); await logout(); nav('/'); }} className="block w-full rounded-md bg-white/15 py-2.5 text-center text-sm font-semibold hover:bg-white/25">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={onClose} className="block rounded-md bg-white py-2.5 text-center text-sm font-medium text-[#1f3d8f]">Log in</Link>
              <Link to="/signup" onClick={onClose} className="block rounded-md bg-white/15 py-2.5 text-center text-sm font-semibold hover:bg-white/25">Sign up</Link>
            </>
          )}
          <div className="flex items-center gap-2 pt-2">
            <Emblem size={28} />
            <div className="text-[10px] leading-tight"><div>Government Of Nepal</div><div>Ministry of Home Affairs</div><div className="font-semibold">Digital Grievance System</div></div>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header() {
  const { user, logout, isStaff } = useAuth();
  const nav = useNavigate();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!user) { setUnread(0); return undefined; }
    const load = () => api.get('/notifications/unread-count').then((r) => setUnread(r.count)).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    window.addEventListener('notifications:changed', load);
    return () => { clearInterval(t); window.removeEventListener('notifications:changed', load); };
  }, [user, pathname]);

  return (
    <header>
      <div className="bg-white">
        <div className="mx-auto flex h-20 max-w-6xl items-center px-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <Emblem />
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] text-slate-500">Government Of Nepal</div>
              <div className="text-[11px] text-slate-500">Ministry of Home Affairs</div>
              <div className="text-[13px] font-bold leading-snug sm:text-lg" style={{ color: NAVY }}>Digital Grievance and Notice Board System</div>
            </div>
          </Link>
          <div className="relative ml-auto flex shrink-0 items-center gap-3.5 pl-3 text-slate-700 sm:gap-5">
            <Link to={user ? '/notifications' : '/login'} aria-label="Notifications" className="relative">
              <BellIcon />
              {unread > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">{unread}</span>}
            </Link>
            <Link to={user ? '/profile' : '/login'} aria-label={user ? 'Account' : 'Log in'} title={user ? user.firstName : 'Log in'}><UserIcon /></Link>
            <button onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open} className="rounded-full p-1"><MenuIcon /></button>
          </div>
        </div>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} />
      <div style={{ backgroundColor: NAVY }}>
        <nav className="mx-auto flex max-w-6xl flex-wrap px-4">
          {isStaff ? (
            <>
              <span className="mr-2 self-center rounded bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950">Admin Panel</span>
              <NavLink to="/admin" end className={tabCls}>Dashboard</NavLink>
              <NavLink to="/admin/grievances" className={tabCls}>Grievances</NavLink>
              <NavLink to="/admin/notices" className={tabCls}>Notices</NavLink>
              <NavLink to="/admin/jobs" className={tabCls}>Jobs</NavLink>
              <NavLink to="/community" className={tabCls}>Community</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end className={tabCls}>Home</NavLink>
              <NavLink to="/notices" className={tabCls}>Notices</NavLink>
              <NavLink to="/jobs" className={tabCls}>Jobs</NavLink>
              <NavLink to="/community" className={tabCls}>Community</NavLink>
              {user && <NavLink to="/grievances" className={tabCls}>My Grievances</NavLink>}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  const { user } = useAuth();
  const l = 'block text-sm text-white/90 hover:underline';
  const h = 'mb-3 text-base font-semibold';
  return (
    <footer className="mt-12 text-white" style={{ backgroundColor: NAVY }}>
      <div className="mx-auto max-w-6xl px-4 pt-10">
        <div className="flex items-center gap-3">
          <Emblem size={44} />
          <div className="text-sm leading-tight">
            <div>Government Of Nepal</div>
            <div>Ministry of Home Affairs</div>
            <div className="font-semibold">Digital Grievance and Notice Board System</div>
          </div>
        </div>
        <div className="mt-8 grid gap-8 pb-8 sm:grid-cols-3">
          <div>
            <h3 className={h}>Quick Links</h3>
            <div className="space-y-2.5">
              <Link to="/" className={l}>Home</Link>
              <Link to="/notices" className={l}>Notices</Link>
              {!user && <Link to="/login" className={l}>Login/Register</Link>}
              <Link to="/faqs" className={l}>FAQs</Link>
            </div>
          </div>
          <div>
            <h3 className={h}>Services</h3>
            <div className="space-y-2.5">
              <Link to="/notices" className={l}>Notice Board</Link>
              <Link to="/jobs" className={l}>Job Listings</Link>
              <Link to="/community" className={l}>Community Issues</Link>
              <Link to="/grievances/new" className={l}>Submit Grievances</Link>
              <Link to="/grievances" className={l}>Track Status</Link>
            </div>
          </div>
          <div>
            <h3 className={h}>About this Project</h3>
            <div className="space-y-2.5 text-sm text-white/90">
              <div className="flex items-start gap-2"><span className="mt-0.5 shrink-0"><InfoIcon size={16} /></span>Demo project, not an official government service</div>
              <a href="https://github.com/ssmsarah/digital-grievance" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:underline"><CodeIcon size={16} />View the source on GitHub</a>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/20 py-4 text-center text-xs">© {new Date().getFullYear()} Digital Grievance and Notice Board System. All Rights Reserved.</div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const full = pathname === '/'; // Home draws its own full-width sections
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Header />
      <main className={full ? 'flex-1' : 'mx-auto w-full max-w-6xl flex-1 px-4 py-8'}><Outlet /></main>
      <Footer />
    </div>
  );
}
