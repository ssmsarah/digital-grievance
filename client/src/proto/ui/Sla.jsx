import { Badge } from './Badge.jsx';
import { Icon } from './icons.jsx';
import { useI18n } from '../i18n.jsx';
import { isOpen, slaMsLeft } from '../data.js';

const DAY = 86400000; const HOUR = 3600000; const MIN = 60000;

/**
 * Time left before the service-time (SLA) deadline.
 * Red badge when overdue, amber when under 24 hours, plain text otherwise. Finished cases show "Done".
 */
export default function Sla({ c }) {
  const { t, fmtNum } = useI18n();
  if (!isOpen(c)) return <span className="text-sm text-muted">{t('sla.done')}</span>;
  const ms = slaMsLeft(c);
  const abs = Math.abs(ms);
  const d = Math.floor(abs / DAY); const h = Math.floor((abs % DAY) / HOUR); const m = Math.floor((abs % HOUR) / MIN);
  const unit = d > 0 ? 'dh' : h > 0 ? 'hm' : 'm';
  const vars = { d: fmtNum(d), h: fmtNum(h), m: fmtNum(m) };
  if (ms < 0) return <Badge tone="danger" icon="alert">{t(`sla.over_${unit}`, vars)}</Badge>;
  if (ms < DAY) return <Badge tone="warn" icon="clock">{t(`sla.left_${unit}`, vars)}</Badge>;
  return <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm text-ink"><Icon name="clock" size={14} className="text-muted" />{t(`sla.left_${unit}`, vars)}</span>;
}
