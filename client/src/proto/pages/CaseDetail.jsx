import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCases } from '../cases.jsx';
import { useMock } from '../mock.js';
import { useI18n } from '../i18n.jsx';
import { DEPARTMENTS, catOf, dueAtFor, deptOf, districtOf, isOpen } from '../data.js';
import { Card, CardBody, CardHeader } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import { Field, Select, Textarea } from '../ui/Field.jsx';
import { Badge, PriorityBadge, StatusBadge } from '../ui/Badge.jsx';
import Timeline from '../ui/Timeline.jsx';
import { Modal, ConfirmDialog } from '../ui/Modal.jsx';
import { EmptyState, ErrorState, NoPermission, Skeleton, LoadingRegion } from '../ui/states.jsx';
import { Icon } from '../ui/icons.jsx';
import { useToast } from '../ui/Toast.jsx';
import Sla from '../ui/Sla.jsx';
import PageHeader from './PageHeader.jsx';

const Row = ({ label, children }) => (
  <div className="grid grid-cols-3 gap-3 py-2.5 text-sm"><dt className="text-muted">{label}</dt><dd className="col-span-2 text-ink">{children}</dd></div>
);

function DetailSkeleton() {
  return (
    <LoadingRegion>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2"><Skeleton className="h-56" /><Skeleton className="h-24" /><Skeleton className="h-80" /></div>
        <div className="space-y-6"><Skeleton className="h-64" /><Skeleton className="h-48" /></div>
      </div>
    </LoadingRegion>
  );
}

/** Keyed by case id, so a half-written reply or note never carries over to another case. */
export default function CaseDetailRoute() {
  const { id } = useParams();
  return <CaseDetail key={id} />;
}

function CaseDetail() {
  const { id } = useParams();
  const { t, pick, fmtNum, fmtDate, fmtTime, lang } = useI18n();
  const toast = useToast();
  const store = useCases();
  const q = useMock(() => store.get(id) || null, { emptyValue: null });
  const c = q.data;

  const [mode, setMode] = useState('reply'); // composer tab: 'reply' | 'note'
  const [text, setText] = useState('');
  const [textErr, setTextErr] = useState('');
  const [dialog, setDialog] = useState(null); // 'route' | 'escalate' | 'close' | 'reopen'
  const [dept, setDept] = useState('');
  const [outcome, setOutcome] = useState('resolved');
  const [note, setNote] = useState('');

  const back = <Link to="/proto/admin/cases" className="mb-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-navy-700 hover:underline"><Icon name="chevronLeft" size={16} />{t('detail.back')}</Link>;

  if (q.status === 'loading') return <><PageHeader back={back} title={id} /><DetailSkeleton /></>;
  if (q.status === 'error') return <><PageHeader back={back} title={id} /><Card><ErrorState onRetry={q.retry} /></Card></>;
  if (q.status === 'forbidden') return <><PageHeader back={back} title={id} /><Card><NoPermission /></Card></>;
  if (!c) return <><PageHeader back={back} title={id} /><Card><EmptyState icon="search" title={t('detail.notfound.title')} body={t('detail.notfound.body')} action={<Button variant="secondary" to="/proto/admin/cases">{t('detail.back')}</Button>} /></Card></>;

  const open = isOpen(c);
  const citizenName = lang === 'ne' ? c.citizen.nameNe : c.citizen.nameEn;
  const close = () => { setDialog(null); setNote(''); };

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) { setTextErr(t('detail.composer.required')); return; }
    if (mode === 'reply') { store.reply(c.id, text.trim()); toast({ tone: 'ok', message: t('toast.reply_sent') }); }
    else { store.note(c.id, text.trim()); toast({ tone: 'ok', message: t('toast.note_saved') }); }
    setText(''); setTextErr('');
  };
  const doRoute = () => { store.route(c.id, dept); toast({ tone: 'ok', message: t('toast.routed', { n: fmtNum(1), dept: pick(deptOf(dept)) }) }); close(); };
  const doEscalate = () => { store.escalate(c.id, note); toast({ tone: 'ok', message: t('toast.escalated') }); close(); };
  const doClose = () => { store.setStatus(c.id, outcome, note); toast({ tone: 'ok', message: t(outcome === 'resolved' ? 'toast.closed_resolved' : 'toast.closed_noaction') }); close(); };
  const doReopen = () => { store.reopen(c.id, note); toast({ tone: 'ok', message: t('toast.reopened') }); close(); };

  return (
    <>
      <PageHeader back={back} title={<span className="font-mono">{c.id}</span>}
        subtitle={<span className="flex flex-wrap items-center gap-2"><StatusBadge status={c.status} /><PriorityBadge priority={c.priority} />{c.escalated && <Badge tone="danger" icon="flame">{t('badge.escalated')}</Badge>}<Sla c={c} /></span>} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title={t('detail.complaint')} />
            <CardBody>
              <h2 className="text-lg font-semibold text-ink">{c.subject}</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">{c.description}</p>
              <dl className="mt-4 divide-y divide-line border-t border-line">
                <Row label={t('col.category')}>{pick(catOf(c.categoryId))}</Row>
                <Row label={t('col.department')}>{pick(deptOf(c.deptId))}</Row>
                <Row label={t('detail.location')}>{t('loc.long', { district: pick(districtOf(c.district)), ward: fmtNum(c.ward) })}</Row>
                <Row label={t('detail.filed')}>{fmtDate(c.createdAt)}, {fmtTime(c.createdAt)}</Row>
                <Row label={t('detail.due')}>{fmtDate(dueAtFor(c))}, {fmtTime(dueAtFor(c))}</Row>
                <Row label={t('detail.citizen')}>{citizenName} · <a href={`tel:${c.citizen.phone}`} className="font-medium text-navy-700 hover:underline">{c.citizen.phone}</a></Row>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={t('detail.attachments')} />
            <CardBody>
              {c.attachments.length === 0 ? <p className="text-sm text-muted">{t('detail.attachments.none')}</p> : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {c.attachments.map((a) => (
                    <li key={a.name} className="flex items-center gap-3 rounded-xl border border-line p-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-tint text-navy-700"><Icon name={a.name.endsWith('.pdf') ? 'file' : 'image'} /></span>
                      <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{a.name}</div><div className="text-xs text-muted">{a.size}</div></div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={t('detail.history')} />
            <CardBody><Timeline items={[...c.timeline].sort((a, b) => a.at - b.at)} /></CardBody>
            <form onSubmit={submit} className="border-t border-line p-4 sm:p-6" noValidate>
              <div role="tablist" aria-label={t('detail.composer')} className="mb-3 inline-flex rounded-xl bg-tint p-1">
                {['reply', 'note'].map((m) => (
                  <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setTextErr(''); }}
                    className={`min-h-9 rounded-lg px-4 text-sm font-semibold ${mode === m ? 'bg-white text-navy-700 shadow-sm' : 'text-muted hover:text-ink'}`}>
                    {m === 'note' && <Icon name="lock" size={14} className="mr-1 inline" />}{t(`detail.tab.${m}`)}
                  </button>
                ))}
              </div>
              {mode === 'note' && <p className="mb-2 flex items-center gap-1 text-xs font-medium text-warn-fg"><Icon name="lock" size={14} />{t('timeline.internal')}</p>}
              {mode === 'reply' && !open ? (
                <p className="rounded-xl bg-tint p-3 text-sm text-muted">{t('detail.reply.closed')}</p>
              ) : (
                <>
                  <Field label={t(`detail.composer.${mode}`)} error={textErr}><Textarea value={text} onChange={(e) => { setText(e.target.value); setTextErr(''); }} rows={4} /></Field>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted">{mode === 'reply' && c.status === 'pending' ? t('detail.reply.hint') : ''}</p>
                    <Button type="submit" icon={mode === 'reply' ? 'send' : 'lock'}>{t(mode === 'reply' ? 'detail.send' : 'detail.save_note')}</Button>
                  </div>
                </>
              )}
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title={t('detail.actions')} />
            <CardBody className="flex flex-col gap-2">
              <Button variant="secondary" icon="swap" onClick={() => { setDept(c.deptId); setDialog('route'); }}>{t('detail.reassign')}</Button>
              {open && <Button variant="secondary" icon="flame" disabled={c.escalated} onClick={() => setDialog('escalate')}>{c.escalated ? t('detail.escalated_already') : t('detail.escalate')}</Button>}
              {open ? <Button variant="danger" icon="lock" onClick={() => { setOutcome('resolved'); setDialog('close'); }}>{t('detail.close')}</Button>
                : <Button icon="undo" onClick={() => setDialog('reopen')}>{t('detail.reopen')}</Button>}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title={t('detail.sla')} />
            <CardBody>
              <div className="text-sm text-muted">{t('detail.sla.target', { h: fmtNum(catOf(c.categoryId).sla) })}</div>
              <div className="mt-2"><Sla c={c} /></div>
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal open={dialog === 'route'} onClose={close} title={t('detail.reassign')}
        footer={<><Button variant="secondary" onClick={close}>{t('common.cancel')}</Button><Button onClick={doRoute} disabled={dept === c.deptId}>{t('bulk.route.confirm')}</Button></>}>
        <Field label={t('col.department')}><Select data-autofocus value={dept} onChange={(e) => setDept(e.target.value)}>{DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{pick(d)}</option>)}</Select></Field>
      </Modal>

      <ConfirmDialog open={dialog === 'escalate'} onCancel={close} onConfirm={doEscalate} title={t('detail.escalate.title')} body={t('detail.escalate.body')} confirmLabel={t('detail.escalate')}>
        <Field label={t('bulk.note')} className="mt-4"><Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      </ConfirmDialog>

      <ConfirmDialog open={dialog === 'close'} onCancel={close} onConfirm={doClose} title={t('detail.close.title')} body={t('detail.close.body')} confirmLabel={t('detail.close')}>
        <Field label={t('detail.close.outcome')} className="mt-4"><Select value={outcome} onChange={(e) => setOutcome(e.target.value)}><option value="resolved">{t('detail.close.resolved')}</option><option value="closed">{t('detail.close.noaction')}</option></Select></Field>
        <Field label={t('bulk.note')} className="mt-3"><Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      </ConfirmDialog>

      <ConfirmDialog open={dialog === 'reopen'} onCancel={close} onConfirm={doReopen} tone="primary" title={t('detail.reopen.title')} body={t('detail.reopen.body')} confirmLabel={t('detail.reopen')}>
        <Field label={t('bulk.note')} className="mt-4"><Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      </ConfirmDialog>
    </>
  );
}
