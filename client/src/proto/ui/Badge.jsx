import { Icon } from './icons.jsx';
import { useI18n } from '../i18n.jsx';

const TONES = {
  danger: 'bg-danger-bg text-danger-fg',
  warn: 'bg-warn-bg text-warn-fg',
  ok: 'bg-ok-bg text-ok-fg',
  info: 'bg-info-bg text-info-fg',
  neutral: 'bg-neutral-bg text-neutral-fg',
};

/** Colour is never the only signal: every badge carries an icon and a text label. */
export function Badge({ tone = 'neutral', icon, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]} ${className}`}>
      {icon && <Icon name={icon} size={14} strokeWidth={2.2} />}{children}
    </span>
  );
}

// status -> [tone, icon]. Amber = pending, blue = in progress, green = resolved, grey = closed.
const STATUS = { pending: ['warn', 'clock'], in_progress: ['info', 'refresh'], resolved: ['ok', 'checkCircle'], closed: ['neutral', 'lock'] };
// priority -> [tone, icon]. Red = urgent, amber = high.
const PRIORITY = { urgent: ['danger', 'flame'], high: ['warn', 'arrowUp'], medium: ['info', 'dot'], low: ['neutral', 'dot'] };

export function StatusBadge({ status }) {
  const { t } = useI18n();
  const [tone, icon] = STATUS[status];
  return <Badge tone={tone} icon={icon}>{t(`status.${status}`)}</Badge>;
}

export function PriorityBadge({ priority }) {
  const { t } = useI18n();
  const [tone, icon] = PRIORITY[priority];
  return <Badge tone={tone} icon={icon}>{t(`priority.${priority}`)}</Badge>;
}
