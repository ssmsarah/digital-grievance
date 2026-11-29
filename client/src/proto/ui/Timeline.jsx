import { Icon } from './icons.jsx';
import { useI18n } from '../i18n.jsx';
import { deptOf } from '../data.js';

const KIND = {
  system: ['inbox', 'bg-neutral-bg text-neutral-fg'],
  status: ['refresh', 'bg-info-bg text-info-fg'],
  reply: ['send', 'bg-ok-bg text-ok-fg'],
  note: ['lock', 'bg-warn-bg text-warn-fg'],
};

/**
 * Vertical history of a case. Internal notes are labelled with a lock and the words
 * "Only admins see this", so they can never be mistaken for something the citizen can read.
 * Items: { id, kind, at, titleKey, vars?, body?, bodyKey?, internal? }.
 */
export default function Timeline({ items }) {
  const { t, pick, fmtDate, fmtTime } = useI18n();
  return (
    <ol className="relative space-y-5">
      <span className="absolute bottom-2 left-4 top-2 w-px bg-line" aria-hidden="true" />
      {items.map((it) => {
        const [icon, tone] = KIND[it.kind] || KIND.system;
        const vars = it.vars?.deptId ? { dept: pick(deptOf(it.vars.deptId)) } : it.vars;
        return (
          <li key={it.id} className="relative flex gap-4">
            <span className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white ${tone}`}><Icon name={icon} size={16} /></span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-x-2 text-sm">
                <span className="font-semibold text-ink">{t(it.titleKey, vars)}</span>
                {it.internal && <span className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-2 py-0.5 text-xs font-semibold text-warn-fg"><Icon name="lock" size={12} />{t('timeline.internal')}</span>}
              </div>
              <time className="text-xs text-muted" dateTime={new Date(it.at).toISOString()}>{fmtDate(it.at)}, {fmtTime(it.at)}</time>
              {(it.bodyKey || it.body) && <p className={`mt-1 text-sm ${it.internal ? 'rounded-lg bg-warn-bg/50 p-2 text-ink' : 'text-muted'}`}>{it.bodyKey ? t(it.bodyKey) : it.body}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
