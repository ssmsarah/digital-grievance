import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCases } from '../cases.jsx';
import { useMock } from '../mock.js';
import { useI18n } from '../i18n.jsx';
import { CATEGORIES, DEPARTMENTS, DISTRICTS, PRIORITIES, PRIORITY_RANK, STATUSES, STATUS_RANK, catOf, dueAtFor, deptOf, districtOf, isOpen, isOverdue, startOfToday } from '../data.js';
import { Card } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import { Field, Input, Select, Textarea } from '../ui/Field.jsx';
import { Badge, PriorityBadge, StatusBadge } from '../ui/Badge.jsx';
import Table, { Pagination } from '../ui/Table.jsx';
import { Modal, ConfirmDialog } from '../ui/Modal.jsx';
import { EmptyState, ErrorState, NoPermission, SkeletonRows } from '../ui/states.jsx';
import { useToast } from '../ui/Toast.jsx';
import Sla from '../ui/Sla.jsx';
import PageHeader from './PageHeader.jsx';

const PAGE_SIZE = 10;
const TABS = ['all', 'pending', 'in_progress', 'overdue', 'escalated', 'resolved', 'closed'];
const DAY = 86400000;

const TAB_FILTER = {
  all: () => true,
  pending: (c) => c.status === 'pending',
  in_progress: (c) => c.status === 'in_progress',
  overdue: isOverdue,
  escalated: (c) => c.escalated,
  resolved: (c) => c.status === 'resolved',
  closed: (c) => c.status === 'closed',
};

const csvCell = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;

export default function CaseQueue() {
  const { t, pick, fmtNum, fmtDate, lang } = useI18n();
  const toast = useToast();
  const store = useCases();
  const [params, setParams] = useSearchParams();
  const q = useMock(() => store.cases, { emptyValue: [] });

  // Filters live in the URL so a link from the overview (or a bookmark) opens the right view.
  const f = {
    tab: TABS.includes(params.get('tab')) ? params.get('tab') : 'all',
    q: params.get('q') || '', priority: params.get('priority') || '', dept: params.get('dept') || '',
    date: params.get('date') || '', district: params.get('district') || '', ward: params.get('ward') || '',
  };
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };
  const filtersActive = Boolean(f.q || f.priority || f.dept || f.date || f.district || f.ward);
  const clearFilters = ({ keepTab = true } = {}) => {
    const next = new URLSearchParams();
    if (keepTab && f.tab !== 'all') next.set('tab', f.tab);
    if (params.get('state')) next.set('state', params.get('state'));
    setParams(next, { replace: true });
  };

  const [sort, setSort] = useState({ key: 'created', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(new Set());
  const [dialog, setDialog] = useState(null); // 'route' | 'status' | null
  const [showFilters, setShowFilters] = useState(false); // phones only: filters collapse behind a button
  const [bulk, setBulk] = useState({ dept: DEPARTMENTS[0].id, status: 'in_progress', note: '' });
  const [confirmStatus, setConfirmStatus] = useState(false);

  const onSort = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'created' ? 'desc' : 'asc' }));
  const filterKey = JSON.stringify(f);
  useEffect(() => setPage(1), [filterKey, sort]);
  // Rows hidden by a new filter must not stay selected for a bulk action.
  useEffect(() => setSelected(new Set()), [filterKey]);

  const all = q.data;
  const counts = useMemo(() => Object.fromEntries(TABS.map((k) => [k, all.filter(TAB_FILTER[k]).length])), [all]);

  const rows = useMemo(() => {
    const term = f.q.trim().toLowerCase();
    const since = f.date === 'today' ? startOfToday() : f.date === '7d' ? Date.now() - 7 * DAY : f.date === '30d' ? Date.now() - 30 * DAY : 0;
    const list = all.filter((c) => TAB_FILTER[f.tab](c)
      && (!term || [c.id, c.subject, c.citizen.nameEn, c.citizen.nameNe, c.citizen.phone].some((s) => s.toLowerCase().includes(term)))
      && (!f.priority || c.priority === f.priority) && (!f.dept || c.deptId === f.dept)
      && (!since || c.createdAt >= since) && (!f.district || c.district === f.district) && (!f.ward || String(c.ward) === f.ward));
    const dir = sort.dir === 'asc' ? 1 : -1;
    const val = { created: (c) => c.createdAt, subject: (c) => c.subject.toLowerCase(), priority: (c) => PRIORITY_RANK[c.priority], status: (c) => STATUS_RANK[c.status], sla: (c) => (isOpen(c) ? dueAtFor(c) : Infinity) }[sort.key];
    return [...list].sort((a, b) => (val(a) > val(b) ? dir : val(a) < val(b) ? -dir : 0));
  }, [all, f.tab, f.q, f.priority, f.dept, f.date, f.district, f.ward, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  // A bulk change can shrink the list, so never point past the last page.
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / PAGE_SIZE)));
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const exportCsv = () => {
    const head = ['ID', 'Subject', 'Category', 'Department', 'Priority', 'Status', 'Filed', 'Due', 'District', 'Ward', 'Citizen', 'Phone'];
    const lines = rows.map((c) => [c.id, c.subject, catOf(c.categoryId).en, deptOf(c.deptId).en, c.priority, c.status, new Date(c.createdAt).toISOString(), new Date(dueAtFor(c)).toISOString(), districtOf(c.district).en, c.ward, c.citizen.nameEn, c.citizen.phone].map(csvCell).join(','));
    const blob = new Blob(['\uFEFF' + [head.map(csvCell).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `cases-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click(); URL.revokeObjectURL(a.href);
    toast({ tone: 'ok', message: t('toast.exported', { n: fmtNum(rows.length) }) });
  };

  const applyRoute = () => {
    store.route([...selected], bulk.dept);
    toast({ tone: 'ok', message: t('toast.routed', { n: fmtNum(selected.size), dept: pick(deptOf(bulk.dept)) }) });
    setSelected(new Set()); setDialog(null);
  };
  const applyStatus = () => {
    store.setStatus([...selected], bulk.status, bulk.note);
    toast({ tone: 'ok', message: t('toast.status_changed', { n: fmtNum(selected.size), status: t(`status.${bulk.status}`) }) });
    setSelected(new Set()); setDialog(null); setConfirmStatus(false); setBulk((b) => ({ ...b, note: '' }));
  };
  const onStatusSubmit = (e) => { e.preventDefault(); if (bulk.status === 'closed') setConfirmStatus(true); else applyStatus(); };

  const columns = [
    { key: 'created', header: t('col.id'), sortable: true, render: (c) => (
      <div className="whitespace-nowrap"><Link to={`/proto/admin/cases/${c.id}`} className="font-mono text-[13px] font-semibold text-navy-700 hover:underline">{c.id}</Link><div className="text-xs text-muted">{fmtDate(c.createdAt)}</div></div>) },
    { key: 'subject', header: t('col.subject'), sortable: true, className: 'min-w-[15rem]', render: (c) => (
      <div><div className="font-medium text-ink">{c.subject}</div><div className="text-xs text-muted">{lang === 'ne' ? c.citizen.nameNe : c.citizen.nameEn} · {t('loc.short', { district: pick(districtOf(c.district)), ward: fmtNum(c.ward) })}</div></div>) },
    { key: 'category', header: t('col.category'), render: (c) => <span className="text-sm">{pick(catOf(c.categoryId))}</span> },
    { key: 'dept', header: t('col.department'), render: (c) => <span className="text-sm">{pick(deptOf(c.deptId))}</span> },
    { key: 'priority', header: t('col.priority'), sortable: true, render: (c) => <PriorityBadge priority={c.priority} /> },
    { key: 'status', header: t('col.status'), sortable: true, render: (c) => <div className="flex flex-col items-start gap-1"><StatusBadge status={c.status} />{c.escalated && <Badge tone="danger" icon="flame">{t('badge.escalated')}</Badge>}</div> },
    { key: 'sla', header: t('col.sla'), sortable: true, render: (c) => <Sla c={c} /> },
  ];

  const card = (c) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2"><Link to={`/proto/admin/cases/${c.id}`} className="font-mono text-sm font-semibold text-navy-700">{c.id}</Link><StatusBadge status={c.status} /></div>
      <div className="font-medium text-ink">{c.subject}</div>
      <div className="text-xs text-muted">{pick(catOf(c.categoryId))} · {pick(deptOf(c.deptId))}</div>
      <div className="flex flex-wrap items-center gap-2"><PriorityBadge priority={c.priority} />{c.escalated && <Badge tone="danger" icon="flame">{t('badge.escalated')}</Badge>}<Sla c={c} /></div>
    </div>
  );

  let content;
  if (q.status === 'loading') content = <SkeletonRows rows={8} />;
  else if (q.status === 'error') content = <ErrorState onRetry={q.retry} />;
  else if (q.status === 'forbidden') content = <NoPermission />;
  else if (rows.length === 0) {
    content = filtersActive || f.tab !== 'all'
      ? <EmptyState icon="search" title={t('queue.empty.filtered.title')} body={t('queue.empty.filtered.body')} action={<Button variant="secondary" onClick={() => clearFilters({ keepTab: false })}>{t('queue.clear')}</Button>} />
      : <EmptyState icon="inbox" title={t('queue.empty.title')} body={t('queue.empty.body')} />;
  } else {
    content = (
      <>
        <Table caption={t('nav.cases')} columns={columns} rows={pageRows} rowKey={(c) => c.id} sort={sort} onSort={onSort} selectable selected={selected} onSelect={setSelected} renderCard={card} />
        <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
      </>
    );
  }

  const ready = q.status === 'ready';
  const blocked = q.status === 'error' || q.status === 'forbidden'; // nothing else may show if the data can't be shown
  return (
    <>
      <PageHeader title={t('nav.cases')} subtitle={t('queue.subtitle')} actions={<Button variant="secondary" icon="download" onClick={exportCsv} disabled={!ready || rows.length === 0}>{t('queue.export')}</Button>} />

      <Card>
        {!blocked && <div role="tablist" aria-label={t('queue.tabs')} className="flex gap-1 overflow-x-auto border-b border-line px-2 pt-2 sm:px-4">
          {TABS.map((k) => (
            <button key={k} role="tab" type="button" aria-selected={f.tab === k} onClick={() => setFilter('tab', k === 'all' ? '' : k)}
              className={`-mb-px flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-semibold ${f.tab === k ? 'border-navy-700 text-navy-700' : 'border-transparent text-muted hover:text-ink'}`}>
              {t(`tab.${k}`)}
              {ready && <span className={`rounded-full px-2 py-0.5 text-xs ${k === 'overdue' || k === 'escalated' ? (counts[k] ? 'bg-danger-bg text-danger-fg' : 'bg-neutral-bg text-neutral-fg') : 'bg-neutral-bg text-neutral-fg'}`}>{fmtNum(counts[k])}</span>}
            </button>
          ))}
        </div>}

        {!blocked && <form role="search" aria-label={t('queue.filters')} onSubmit={(e) => e.preventDefault()} className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-6">
          <div className="flex items-end gap-2 sm:col-span-2">
            <Field label={t('queue.search')} className="min-w-0 flex-1"><Input type="search" value={f.q} onChange={(e) => setFilter('q', e.target.value)} placeholder={t('header.search_placeholder')} /></Field>
            <Button variant="secondary" icon="filter" className="sm:hidden" aria-expanded={showFilters} aria-controls="queue-filters" onClick={() => setShowFilters((s) => !s)}>{t('queue.filters_btn')}{filtersActive ? ` •` : ''}</Button>
          </div>
          <div id="queue-filters" className={`${showFilters ? 'grid' : 'hidden'} gap-3 sm:contents`}>
          <Field label={t('col.priority')}><Select value={f.priority} onChange={(e) => setFilter('priority', e.target.value)}><option value="">{t('filter.all')}</option>{PRIORITIES.map((p) => <option key={p} value={p}>{t(`priority.${p}`)}</option>)}</Select></Field>
          <Field label={t('col.department')}><Select value={f.dept} onChange={(e) => setFilter('dept', e.target.value)}><option value="">{t('filter.all')}</option>{DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{pick(d)}</option>)}</Select></Field>
          <Field label={t('filter.date')}><Select value={f.date} onChange={(e) => setFilter('date', e.target.value)}><option value="">{t('filter.any_time')}</option><option value="today">{t('filter.today')}</option><option value="7d">{t('filter.7d')}</option><option value="30d">{t('filter.30d')}</option></Select></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t('filter.district')}><Select value={f.district} onChange={(e) => setFilter('district', e.target.value)}><option value="">{t('filter.all')}</option>{DISTRICTS.map((d) => <option key={d.id} value={d.id}>{pick(d)}</option>)}</Select></Field>
            <Field label={t('filter.ward')}><Select value={f.ward} onChange={(e) => setFilter('ward', e.target.value)}><option value="">{t('filter.all')}</option>{Array.from({ length: 32 }, (_, i) => <option key={i + 1} value={i + 1}>{fmtNum(i + 1)}</option>)}</Select></Field>
          </div>
          </div>
          {filtersActive && <div className="sm:col-span-2 lg:col-span-6"><Button variant="ghost" size="sm" icon="x" onClick={() => clearFilters()}>{t('queue.clear')}</Button></div>}
        </form>}

        {selected.size > 0 && (
          <div role="region" aria-label={t('bulk.region')} className="flex flex-wrap items-center gap-3 border-b border-line bg-info-bg/50 px-4 py-3 sm:px-6">
            <span className="text-sm font-semibold text-ink" aria-live="polite">{t('bulk.selected', { n: fmtNum(selected.size) })}</span>
            <Button size="sm" variant="secondary" icon="swap" onClick={() => setDialog('route')}>{t('bulk.route')}</Button>
            <Button size="sm" variant="secondary" icon="refresh" onClick={() => setDialog('status')}>{t('bulk.status')}</Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>{t('bulk.clear')}</Button>
          </div>
        )}

        {content}
      </Card>

      <Modal open={dialog === 'route'} onClose={() => setDialog(null)} title={t('bulk.route.title', { n: fmtNum(selected.size) })}
        footer={<><Button variant="secondary" onClick={() => setDialog(null)}>{t('common.cancel')}</Button><Button onClick={applyRoute}>{t('bulk.route.confirm')}</Button></>}>
        <Field label={t('col.department')}><Select data-autofocus value={bulk.dept} onChange={(e) => setBulk({ ...bulk, dept: e.target.value })}>{DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{pick(d)}</option>)}</Select></Field>
      </Modal>

      <Modal open={dialog === 'status'} onClose={() => setDialog(null)} title={t('bulk.status.title', { n: fmtNum(selected.size) })}>
        <form onSubmit={onStatusSubmit} className="space-y-4">
          <Field label={t('col.status')}><Select data-autofocus value={bulk.status} onChange={(e) => setBulk({ ...bulk, status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}</Select></Field>
          <Field label={t('bulk.note')} hint={t('bulk.note.hint')}><Textarea rows={3} value={bulk.note} onChange={(e) => setBulk({ ...bulk, note: e.target.value })} /></Field>
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setDialog(null)}>{t('common.cancel')}</Button><Button type="submit">{t('bulk.status.confirm')}</Button></div>
        </form>
      </Modal>

      <ConfirmDialog open={confirmStatus} onCancel={() => setConfirmStatus(false)} onConfirm={applyStatus} title={t('bulk.close.title', { n: fmtNum(selected.size) })} body={t('bulk.close.body')} confirmLabel={t('bulk.close.confirm')} />
    </>
  );
}
