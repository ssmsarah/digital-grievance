import { Link } from 'react-router-dom';
import { useCases } from '../cases.jsx';
import { useMock } from '../mock.js';
import { useI18n } from '../i18n.jsx';
import { CATEGORIES, PRIORITY_RANK, dailySeries, isOpen, isOverdue, startOfToday } from '../data.js';
import { Card, CardBody, CardHeader } from '../ui/Card.jsx';
import { PriorityBadge, Badge } from '../ui/Badge.jsx';
import { BarChart, LineChart } from '../ui/charts.jsx';
import { EmptyState, ErrorState, NoPermission, Skeleton, LoadingRegion } from '../ui/states.jsx';
import { Icon } from '../ui/icons.jsx';
import Button from '../ui/Button.jsx';
import Sla from '../ui/Sla.jsx';
import PageHeader from './PageHeader.jsx';

const TONES = { neutral: 'bg-tint text-navy-700', info: 'bg-info-bg text-info-fg', danger: 'bg-danger-bg text-danger-fg', ok: 'bg-ok-bg text-ok-fg' };

function Metric({ to, icon, tone, label, value, hint }) {
  return (
    <Link to={to} className="group block rounded-xl border border-line bg-white p-4 transition hover:border-navy-700/40 hover:shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${TONES[tone]}`}><Icon name={icon} size={18} /></span>
      </div>
      <div className="mt-2 text-3xl font-bold tabular-nums text-ink">{value}</div>
      <div className="mt-1 flex items-center justify-between text-xs text-muted">
        <span>{hint}</span>
        <Icon name="arrowRight" size={14} className="opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100" />
      </div>
    </Link>
  );
}

function OverviewSkeleton() {
  return (
    <LoadingRegion>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}</div>
      <div className="mt-6 grid gap-6 lg:grid-cols-5"><Skeleton className="h-80 lg:col-span-3" /><Skeleton className="h-80 lg:col-span-2" /></div>
      <Skeleton className="mt-6 h-72" />
    </LoadingRegion>
  );
}

export default function Overview() {
  const { t, pick, fmtNum } = useI18n();
  const { cases } = useCases();
  const q = useMock(() => cases, { emptyValue: [] });

  let body;
  if (q.status === 'loading') body = <OverviewSkeleton />;
  else if (q.status === 'error') body = <Card><ErrorState onRetry={q.retry} /></Card>;
  else if (q.status === 'forbidden') body = <Card><NoPermission /></Card>;
  else if (q.data.length === 0) body = <Card><EmptyState icon="inbox" title={t('overview.empty.title')} body={t('overview.empty.body')} /></Card>;
  else {
    const all = q.data;
    const today = startOfToday();
    const newToday = all.filter((c) => c.createdAt >= today).length;
    const inProgress = all.filter((c) => c.status === 'in_progress').length;
    const overdue = all.filter(isOverdue).length;
    const done = all.filter((c) => c.status === 'resolved' || c.status === 'closed').length;
    const rate = Math.round((done / all.length) * 100);

    const attention = all.filter((c) => isOpen(c) && (c.escalated || isOverdue(c) || c.priority === 'urgent'))
      .sort((a, b) => Number(b.escalated) - Number(a.escalated) || Number(isOverdue(b)) - Number(isOverdue(a)) || PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority])
      .slice(0, 5);

    const byCat = CATEGORIES.map((c) => ({ id: c.id, label: pick(c), value: all.filter((x) => x.categoryId === c.id).length }))
      .filter((c) => c.value > 0).sort((a, b) => b.value - a.value);

    const days = dailySeries(all, 30);
    const series = [
      { id: 'received', label: t('chart.received'), color: '#2a78d6', values: days.map((d) => d.received) },
      { id: 'resolved', label: t('chart.resolved'), color: '#eb6834', values: days.map((d) => d.resolved) },
    ];

    body = (
      <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric to="/proto/admin/cases?date=today" icon="inbox" tone="neutral" label={t('metric.new_today')} value={fmtNum(newToday)} hint={t('metric.new_today.hint')} />
          <Metric to="/proto/admin/cases?tab=in_progress" icon="refresh" tone="info" label={t('metric.in_progress')} value={fmtNum(inProgress)} hint={t('metric.in_progress.hint')} />
          <Metric to="/proto/admin/cases?tab=overdue" icon="alert" tone="danger" label={t('metric.overdue')} value={fmtNum(overdue)} hint={t('metric.overdue.hint')} />
          <Metric to="/proto/admin/cases?tab=resolved" icon="checkCircle" tone="ok" label={t('metric.resolved_rate')} value={`${fmtNum(rate)}%`} hint={t('metric.resolved_rate.hint', { n: fmtNum(done), total: fmtNum(all.length) })} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <Card className="min-w-0 lg:col-span-3">
            <CardHeader title={t('overview.attention')} action={<Link to="/proto/admin/cases?tab=overdue" className="text-sm font-semibold text-navy-700 hover:underline">{t('common.view_all')}</Link>} />
            {attention.length === 0 ? (
              <EmptyState icon="checkCircle" title={t('overview.attention.empty.title')} body={t('overview.attention.empty.body')} />
            ) : (
              <ul className="divide-y divide-line">
                {attention.map((c) => (
                  <li key={c.id}>
                    <Link to={`/proto/admin/cases/${c.id}`} className="flex min-w-0 flex-col gap-2 px-4 py-3 hover:bg-tint sm:flex-row sm:items-center sm:gap-4 sm:px-6">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-muted"><span className="font-mono">{c.id}</span>{c.escalated && <Badge tone="danger" icon="flame">{t('badge.escalated')}</Badge>}</div>
                        <div className="truncate text-sm font-medium text-ink">{c.subject}</div>
                      </div>
                      <div className="flex items-center gap-2"><PriorityBadge priority={c.priority} /><Sla c={c} /></div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="min-w-0 lg:col-span-2">
            <CardHeader title={t('overview.by_category')} />
            <CardBody><BarChart data={byCat} unit={t('chart.cases')} label={t('overview.by_category')} /></CardBody>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader title={t('overview.trend')} />
          <CardBody><LineChart days={days.map((d) => d.day)} series={series} label={t('overview.trend')} /></CardBody>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('overview.title')} subtitle={t('overview.subtitle')} actions={<Button variant="secondary" icon="inbox" to="/proto/admin/cases">{t('nav.cases')}</Button>} />
      {body}
    </>
  );
}
