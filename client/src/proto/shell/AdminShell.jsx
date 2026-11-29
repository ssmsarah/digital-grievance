import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Emblem } from '../../components/Layout.jsx';
import { Icon } from '../ui/icons.jsx';
import Popover from '../ui/Popover.jsx';
import { useI18n } from '../i18n.jsx';
import { useCases } from '../cases.jsx';
import { NOTIFICATIONS } from '../data.js';

const NAV = [
  { to: '/proto/admin', key: 'nav.overview', icon: 'home', match: (l) => l.pathname === '/proto/admin' },
  { to: '/proto/admin/cases', key: 'nav.cases', icon: 'inbox', count: 'pending', match: (l) => l.pathname.startsWith('/proto/admin/cases') && !l.search.includes('tab=escalated') },
  { to: '/proto/admin/cases?tab=escalated', key: 'nav.escalations', icon: 'alert', count: 'escalated', match: (l) => l.pathname === '/proto/admin/cases' && l.search.includes('tab=escalated') },
  { to: '/proto/admin/departments', key: 'nav.departments', icon: 'building', match: (l) => l.pathname.includes('/departments') },
  { to: '/proto/admin/reports', key: 'nav.reports', icon: 'chart', match: (l) => l.pathname.includes('/reports') },
  { to: '/proto/admin/content', key: 'nav.content', icon: 'megaphone', match: (l) => l.pathname.includes('/content') },
  { to: '/proto/admin/audit', key: 'nav.audit', icon: 'clipboard', match: (l) => l.pathname.includes('/audit') },
  { to: '/proto/admin/settings', key: 'nav.settings', icon: 'gear', match: (l) => l.pathname.includes('/settings') },
];

function Sidebar({ onNavigate }) {
  const { t, fmtNum } = useI18n();
  const { cases } = useCases();
  const loc = useLocation();
  const counts = { pending: cases.filter((c) => c.status === 'pending').length, escalated: cases.filter((c) => c.escalated).length };
  return (
    <div className="on-dark flex h-full flex-col bg-navy-900 text-white">
      <div className="flex items-center gap-3 px-5 py-5">
        <Emblem size={40} />
        <div className="leading-tight">
          <div className="text-[11px] text-white/70">{t('brand.gov')}</div>
          <div className="text-sm font-semibold">{t('brand.admin')}</div>
        </div>
      </div>
      <nav aria-label={t('nav.main')} className="flex-1 overflow-y-auto px-3 pb-4">
        <ul className="space-y-1">
          {NAV.map((n) => {
            const active = n.match(loc);
            return (
              <li key={n.key}>
                <Link to={n.to} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium ${active ? 'bg-white text-navy-900' : 'text-white/85 hover:bg-white/10'}`}>
                  <Icon name={n.icon} size={20} />
                  <span className="flex-1">{t(n.key)}</span>
                  {n.count && counts[n.count] > 0 && (
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${active ? 'bg-navy-900 text-white' : n.count === 'escalated' ? 'bg-danger-bg text-danger-fg' : 'bg-white/15 text-white'}`}>{fmtNum(counts[n.count])}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-white/15 p-3">
        <Link to="/" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-white/80 hover:bg-white/10"><Icon name="globe" size={20} />{t('nav.live_site')}</Link>
      </div>
    </div>
  );
}

function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  const base = 'min-h-9 rounded-lg px-3 text-sm font-semibold';
  return (
    <div role="group" aria-label={t('header.language')} className="flex rounded-xl border border-line bg-white p-0.5">
      <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => setLang('en')} className={`${base} ${lang === 'en' ? 'bg-navy-700 text-white' : 'text-ink hover:bg-tint'}`}>EN</button>
      <button type="button" lang="ne" aria-pressed={lang === 'ne'} onClick={() => setLang('ne')} className={`${base} ${lang === 'ne' ? 'bg-navy-700 text-white' : 'text-ink hover:bg-tint'}`}>नेपाली</button>
    </div>
  );
}

function Header({ onMenu }) {
  const { t, pick, fmtDate, fmtTime } = useI18n();
  const { cases } = useCases();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const submit = (e) => { e.preventDefault(); nav(`/proto/admin/cases${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); };
  const iconBtn = 'relative flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-tint';

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-white px-3 py-2 sm:gap-3 sm:px-6">
      <button type="button" onClick={onMenu} aria-label={t('header.open_menu')} className={`${iconBtn} lg:hidden`}><Icon name="menu" /></button>
      <form onSubmit={submit} role="search" className="relative min-w-0 flex-1 sm:max-w-md">
        <label htmlFor="global-search" className="sr-only">{t('header.search_label')}</label>
        <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input id="global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('header.search_placeholder')}
          className="min-h-11 w-full rounded-xl border border-line bg-tint pl-10 pr-3 text-sm text-ink placeholder:text-muted" />
      </form>
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <div className="hidden sm:block"><LanguageToggle /></div>
        <Popover label={t('header.notifications')} className={iconBtn} button={<><Icon name="bell" /><span className="absolute right-2 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-fg px-1 text-[10px] font-bold text-white">{NOTIFICATIONS.length}</span></>}>
          {(close) => (
            <div>
              <div className="border-b border-line px-4 py-3 text-sm font-semibold">{t('header.notifications')}</div>
              <ul className="max-h-80 divide-y divide-line overflow-y-auto">
                {NOTIFICATIONS.map((n) => {
                  const c = cases[n.caseIndex];
                  return (
                    <li key={n.id}>
                      <Link to={`/proto/admin/cases/${c.id}`} onClick={close} className="block px-4 py-3 hover:bg-tint">
                        <div className="text-sm text-ink">{t(`notif.${n.id}`)}</div>
                        <div className="mt-0.5 text-xs text-muted">{c.id} · {fmtDate(n.at)}, {fmtTime(n.at)}</div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link to="/proto/admin/cases" onClick={close} className="block border-t border-line px-4 py-3 text-center text-sm font-semibold text-navy-700 hover:bg-tint">{t('header.view_all_cases')}</Link>
            </div>
          )}
        </Popover>
        <Popover label={t('header.profile')} className="flex h-11 items-center gap-2 rounded-xl px-1 hover:bg-tint sm:px-2"
          button={<><span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-700 text-sm font-bold text-white">PA</span><Icon name="chevronDown" size={16} className="hidden text-muted sm:block" /></>}>
          {(close) => (
            <div className="py-1">
              <div className="border-b border-line px-4 py-3"><div className="text-sm font-semibold">{t('header.admin_name')}</div><div className="text-xs text-muted">admin@portal.gov</div></div>
              <div className="px-4 py-3 sm:hidden"><LanguageToggle /></div>
              <Link to="/" onClick={close} className="flex min-h-11 items-center gap-2 px-4 text-sm hover:bg-tint"><Icon name="globe" size={18} />{t('nav.live_site')}</Link>
              <Link to="/" onClick={close} className="flex min-h-11 items-center gap-2 px-4 text-sm hover:bg-tint"><Icon name="logout" size={18} />{t('header.sign_out')}</Link>
            </div>
          )}
        </Popover>
      </div>
    </header>
  );
}

/** Admin layout: fixed sidebar on desktop, slide-in drawer on phones, skip link for keyboard users. */
export default function AdminShell() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="proto-root min-h-screen bg-tint text-ink">
      <a href="#main" className="sr-only z-[70] rounded-lg bg-white px-4 py-2 font-semibold text-navy-700 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">{t('common.skip')}</a>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 lg:block"><Sidebar /></aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw]" aria-label={t('nav.main')}>
            <Sidebar onNavigate={() => setOpen(false)} />
            <button type="button" onClick={() => setOpen(false)} aria-label={t('common.close')} className="on-dark absolute right-3 top-4 rounded-lg p-2 text-white hover:bg-white/10"><Icon name="x" /></button>
          </aside>
        </div>
      )}
      <div className="lg:pl-64">
        <Header onMenu={() => setOpen(true)} />
        <main id="main" tabIndex={-1} className="mx-auto max-w-[1200px] p-4 outline-none sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
