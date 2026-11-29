import { useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { Card, CardBody, CardHeader } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import { Checkbox, Field, Input, Select, Textarea } from '../ui/Field.jsx';
import { Badge, PriorityBadge, StatusBadge } from '../ui/Badge.jsx';
import Table from '../ui/Table.jsx';
import { Modal, ConfirmDialog } from '../ui/Modal.jsx';
import Timeline from '../ui/Timeline.jsx';
import Stepper from '../ui/Stepper.jsx';
import { EmptyState, ErrorState, Skeleton } from '../ui/states.jsx';
import { useToast } from '../ui/Toast.jsx';
import { Icon } from '../ui/icons.jsx';
import PageHeader from './PageHeader.jsx';

const COLORS = [
  ['navy-700', '#1F3B8A', 'Primary: buttons, links, active states'],
  ['navy-900', '#14285F', 'Sidebar and header bars'],
  ['tint', '#F3F7FC', 'Page and section background'],
  ['line', '#D5DEEC', 'Borders and dividers'],
  ['ink', '#0F1B3D', 'Body text'],
  ['muted', '#566280', 'Secondary text (5.9:1 on white)'],
];
const STATUS = [
  ['Urgent / overdue', '#B42318', '#FEE4E2', 'danger'], ['High / pending', '#93370D', '#FEF0C7', 'warn'],
  ['Resolved', '#05603A', '#D1FADF', 'ok'], ['In progress', '#194185', '#D1E0FF', 'info'], ['Closed / low', '#3F4A63', '#E7EAF0', 'neutral'],
];
const TYPE = [['Page title', 'text-2xl font-bold', '24 / 32 bold'], ['Section title', 'text-base font-semibold', '16 / 24 semibold'], ['Body', 'text-sm', '14 / 20 regular'], ['Caption', 'text-xs text-muted', '12 / 16 regular']];
const SPACING = [4, 8, 16, 24, 32, 48];

const H = ({ children }) => <h2 className="mb-3 mt-10 text-lg font-bold text-ink first:mt-0">{children}</h2>;

/** Living reference for the admin prototype: tokens first, then every reusable component in its states. */
export default function DesignSystem() {
  const { t } = useI18n();
  const toast = useToast();
  const [modal, setModal] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [step, setStep] = useState(1);
  const rows = [{ id: 'GRV-2026-00501', s: 'Streetlight out near ward office', p: 'high', st: 'in_progress' }, { id: 'GRV-2026-00502', s: 'पानीको पाइप फुटेको', p: 'urgent', st: 'pending' }];

  return (
    <>
      <PageHeader title={t('ds.title')} subtitle={t('ds.subtitle')} />

      <H>Colour</H>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {COLORS.map(([n, hex, use]) => (
          <div key={n} className="flex items-center gap-3 rounded-xl border border-line bg-white p-3"><span className="h-12 w-12 shrink-0 rounded-lg border border-line" style={{ background: hex }} /><div><div className="text-sm font-semibold">{n} <span className="font-mono text-xs font-normal text-muted">{hex}</span></div><div className="text-xs text-muted">{use}</div></div></div>
        ))}
      </div>
      <h3 className="mb-2 mt-5 text-sm font-semibold">Status (text colour on its own tint, always with an icon and a label)</h3>
      <div className="flex flex-wrap gap-3">{STATUS.map(([n, fg, bg]) => <span key={n} className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color: fg, background: bg }}>{n}</span>)}</div>
      <p className="mt-3 max-w-2xl text-sm text-muted">Chart series use a validated blue (#2A78D6) and orange (#EB6834). The brand navy is too dark for the chart colour rules, so it stays on interface elements only.</p>

      <H>Type</H>
      <Card><CardBody className="space-y-3">{TYPE.map(([n, cls, spec]) => <div key={n} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3 last:border-0 last:pb-0"><span className={cls}>{n} <span lang="ne">/ शीर्षक</span></span><span className="font-mono text-xs text-muted">{spec} · Noto Sans + Noto Sans Devanagari</span></div>)}</CardBody></Card>

      <H>Spacing and shape</H>
      <Card><CardBody>
        <div className="flex flex-wrap items-end gap-4">{SPACING.map((s) => <div key={s} className="text-center"><div className="bg-navy-700" style={{ width: s, height: s }} /><div className="mt-1 font-mono text-xs text-muted">{s}px</div></div>)}</div>
        <p className="mt-4 text-sm text-muted">8px base scale. Cards use a 12px radius (<code>rounded-xl</code>), page width stops at 1200px, and tap targets are at least 44px tall on phones.</p>
      </CardBody></Card>

      <H>Buttons</H>
      <Card><CardBody className="flex flex-wrap gap-3">
        <Button>Save changes</Button><Button variant="secondary">Cancel</Button><Button variant="ghost">View all</Button><Button variant="danger">Close case</Button>
        <Button icon="download">Export CSV</Button><Button loading>Sending</Button><Button disabled>Disabled</Button><Button size="sm" variant="secondary">Small</Button>
      </CardBody></Card>

      <H>Form controls</H>
      <Card><CardBody className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" hint="As on your citizenship card"><Input placeholder="Sita Sharma" /></Field>
        <Field label="Phone" error="Enter a 10-digit mobile number" required><Input defaultValue="98410" /></Field>
        <Field label="Department"><Select><option>Water supply</option><option>Electricity</option></Select></Field>
        <Field label="Details"><Textarea rows={3} /></Field>
        <Checkbox label="Keep my name hidden from the public board" />
      </CardBody></Card>

      <H>Badges</H>
      <Card><CardBody className="space-y-3">
        <div className="flex flex-wrap gap-2">{['pending', 'in_progress', 'resolved', 'closed'].map((s) => <StatusBadge key={s} status={s} />)}</div>
        <div className="flex flex-wrap gap-2">{['urgent', 'high', 'medium', 'low'].map((p) => <PriorityBadge key={p} priority={p} />)}<Badge tone="danger" icon="flame">{t('badge.escalated')}</Badge></div>
      </CardBody></Card>

      <H>Table</H>
      <Card><Table caption="Sample" rowKey={(r) => r.id} rows={rows} columns={[
        { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-sm font-semibold text-navy-700">{r.id}</span> },
        { key: 's', header: 'Subject', render: (r) => r.s }, { key: 'p', header: 'Priority', render: (r) => <PriorityBadge priority={r.p} /> }, { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.st} /> },
      ]} /></Card>

      <H>Stepper</H>
      <Card><CardBody>
        <Stepper label="Progress" steps={['Category', 'Details', 'Location', 'Attachments', 'Review']} current={step} />
        <div className="mt-4 flex gap-2"><Button size="sm" variant="secondary" onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</Button><Button size="sm" onClick={() => setStep((s) => Math.min(4, s + 1))}>Next step</Button></div>
      </CardBody></Card>

      <H>Timeline</H>
      <Card><CardBody><Timeline items={[
        { id: 'a', kind: 'system', at: Date.now() - 7e7, titleKey: 'tl.received', bodyKey: 'tl.filed' },
        { id: 'b', kind: 'status', at: Date.now() - 6e7, titleKey: 'tl.in_progress' },
        { id: 'c', kind: 'note', at: Date.now() - 3e7, titleKey: 'tl.note', body: 'Called the department. Field team visits Thursday.', internal: true },
        { id: 'd', kind: 'reply', at: Date.now() - 1e7, titleKey: 'tl.reply', body: 'A team will visit your tole on Thursday morning.' },
      ]} /></CardBody></Card>

      <H>Dialogs and toasts</H>
      <Card><CardBody className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => setModal(true)}>Open dialog</Button>
        <Button variant="danger" onClick={() => setConfirm(true)}>Open confirmation</Button>
        <Button variant="secondary" onClick={() => toast({ tone: 'ok', message: 'Reply sent to the citizen.' })}>Success toast</Button>
        <Button variant="secondary" onClick={() => toast({ tone: 'danger', message: 'Could not save. Check your connection and try again.' })}>Error toast</Button>
      </CardBody></Card>

      <H>States</H>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card><CardHeader title="Loading" /><CardBody className="space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4" /><Skeleton className="h-4 w-3/4" /></CardBody></Card>
        <Card><EmptyState icon="inbox" title="No cases yet" body="New complaints appear here when citizens file them." /></Card>
        <Card><ErrorState onRetry={() => toast({ tone: 'info', message: 'Retrying.' })} /></Card>
      </div>
      <p className="mt-3 text-sm text-muted">Every admin screen also supports <code>?state=loading</code>, <code>?state=empty</code>, <code>?state=error</code> and <code>?state=forbidden</code> in its address, so each state can be reviewed.</p>

      <Modal open={modal} onClose={() => setModal(false)} title="Reassign case" footer={<><Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button><Button onClick={() => setModal(false)}>Reassign</Button></>}>
        <Field label="Department"><Select data-autofocus><option>Water supply</option><option>Roads and transport</option></Select></Field>
      </Modal>
      <ConfirmDialog open={confirm} onCancel={() => setConfirm(false)} onConfirm={() => setConfirm(false)} title="Close this case?" body="The citizen is told the case is closed. You can reopen it later." confirmLabel="Close case" />
    </>
  );
}
