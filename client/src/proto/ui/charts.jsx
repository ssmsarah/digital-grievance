import { useId, useRef, useState } from 'react';
import { useI18n } from '../i18n.jsx';

const INK = '#0f1b3d';
const MUTED = '#566280';
const GRID = '#e7eaf0';

/** "View as table" switch. Every chart has one so the numbers are readable without colour or a mouse. */
function TableToggle({ on, setOn }) {
  const { t } = useI18n();
  return (
    <button type="button" onClick={() => setOn(!on)} aria-pressed={on} className="rounded-lg px-2 py-1 text-xs font-semibold text-navy-700 hover:bg-tint">
      {on ? t('chart.view_chart') : t('chart.view_table')}
    </button>
  );
}

/**
 * Horizontal bar chart for one measure (cases per category). One hue, thin bars,
 * 4px rounded data end, value label at the end of each bar, tooltip on hover or keyboard focus.
 * data: [{ id, label, value }] already sorted.
 */
export function BarChart({ data, unit, label }) {
  const { t, fmtNum } = useI18n();
  const [asTable, setAsTable] = useState(false);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div>
      <div className="mb-3 flex justify-end"><TableToggle on={asTable} setOn={setAsTable} /></div>
      {asTable ? (
        <table className="w-full text-sm">
          <caption className="sr-only">{label}</caption>
          <thead><tr className="text-left text-xs uppercase text-muted"><th className="py-2 font-semibold">{t('chart.category')}</th><th className="py-2 text-right font-semibold">{unit}</th></tr></thead>
          <tbody className="divide-y divide-line">{data.map((d) => <tr key={d.id}><td className="py-2">{d.label}</td><td className="py-2 text-right tabular-nums">{fmtNum(d.value)}</td></tr>)}</tbody>
        </table>
      ) : (
        <ul aria-label={label} className="space-y-2.5">
          {data.map((d) => {
            const text = t('chart.tooltip_bar', { label: d.label, n: fmtNum(d.value), unit, pct: Math.round((d.value / total) * 100) });
            return (
              <li key={d.id} tabIndex={0} aria-label={text} className="group relative grid grid-cols-[minmax(6rem,10rem)_1fr_2.5rem] items-center gap-3 rounded-lg outline-offset-2">
                <span className="truncate text-sm text-ink">{d.label}</span>
                <span className="h-3 rounded-r-[4px] bg-neutral-bg/0">
                  <span className="block h-3 rounded-r-[4px] bg-series-1 transition-[width]" style={{ width: `${(d.value / max) * 100}%`, minWidth: d.value ? 4 : 0 }} />
                </span>
                <span className="text-right text-sm font-semibold tabular-nums text-ink">{fmtNum(d.value)}</span>
                <span role="tooltip" className="pointer-events-none absolute -top-9 left-24 z-10 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs text-white shadow group-hover:block group-focus-visible:block">{text}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/**
 * Two-series line chart over days. 2px lines, 10px end markers with a surface ring, recessive grid,
 * legend + direct labels, crosshair tooltip on pointer move, and arrow-key navigation.
 * series: [{ id, label, color, values: number[] }]; days: Date[]
 */
export function LineChart({ days, series, label }) {
  const { t, fmtNum, fmtDate } = useI18n();
  const [asTable, setAsTable] = useState(false);
  const [hover, setHover] = useState(null);
  const svg = useRef(null);
  const descId = useId();

  const W = 720; const H = 260; const m = { l: 34, r: 84, t: 14, b: 30 };
  const iw = W - m.l - m.r; const ih = H - m.t - m.b;
  const top = Math.max(4, ...series.flatMap((s) => s.values));
  const yMax = Math.ceil(top / 4) * 4;
  const x = (i) => m.l + (i / (days.length - 1)) * iw;
  const y = (v) => m.t + ih - (v / yMax) * ih;
  const ticks = [0, 1, 2, 3, 4].map((k) => (yMax / 4) * k);
  const path = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');

  const idxFromEvent = (e) => {
    const r = svg.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    return Math.min(days.length - 1, Math.max(0, Math.round(((px - m.l) / iw) * (days.length - 1))));
  };
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setHover((h) => Math.min(days.length - 1, (h ?? -1) + 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setHover((h) => Math.max(0, (h ?? days.length) - 1)); }
    if (e.key === 'Escape') setHover(null);
  };

  // End labels: nudge apart if the two lines finish close together.
  const ends = series.map((s) => ({ ...s, ey: y(s.values[s.values.length - 1]) }));
  if (ends.length === 2 && Math.abs(ends[0].ey - ends[1].ey) < 15) {
    const up = ends[0].ey <= ends[1].ey ? 0 : 1;
    ends[up].ey -= 8; ends[1 - up].ey += 8;
  }

  const summary = t('chart.trend_summary', { a: series[0].label, b: series[1].label, days: days.length });

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink" aria-label={t('chart.legend')}>
          {series.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="relative inline-block h-0.5 w-5" style={{ background: s.color }}><span className="absolute -top-[3px] left-1/2 h-2 w-2 -translate-x-1/2 rounded-full" style={{ background: s.color }} /></span>
              {s.label}
            </li>
          ))}
        </ul>
        <TableToggle on={asTable} setOn={setAsTable} />
      </div>

      {asTable ? (
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">{label}</caption>
            <thead className="sticky top-0 bg-white"><tr className="text-left text-xs uppercase text-muted"><th className="py-2 font-semibold">{t('chart.date')}</th>{series.map((s) => <th key={s.id} className="py-2 text-right font-semibold">{s.label}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">{days.map((d, i) => <tr key={i}><td className="py-1.5">{fmtDate(d.getTime(), { day: 'numeric', month: 'short' })}</td>{series.map((s) => <td key={s.id} className="py-1.5 text-right tabular-nums">{fmtNum(s.values[i])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="relative">
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full touch-pan-y" role="img" aria-label={label} aria-describedby={descId} tabIndex={0}
            onPointerMove={(e) => setHover(idxFromEvent(e))} onPointerLeave={() => setHover(null)} onBlur={() => setHover(null)} onKeyDown={onKey}>
            <title>{label}</title>
            <desc id={descId}>{summary}</desc>
            {ticks.map((v) => (
              <g key={v}>
                <line x1={m.l} x2={W - m.r} y1={y(v)} y2={y(v)} stroke={GRID} strokeWidth="1" />
                <text x={m.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill={MUTED}>{fmtNum(v)}</text>
              </g>
            ))}
            {days.map((d, i) => ((i % 7 === 0 && days.length - 1 - i >= 4) || i === days.length - 1) && (
              <text key={i} x={x(i)} y={H - 8} textAnchor={i === days.length - 1 ? 'end' : 'middle'} fontSize="11" fill={MUTED}>{fmtDate(d.getTime(), { day: 'numeric', month: 'short' })}</text>
            ))}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={m.t + ih} stroke={MUTED} strokeWidth="1" strokeDasharray="3 3" />}
            {series.map((s) => <path key={s.id} d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />)}
            {series.map((s) => {
              const i = hover ?? s.values.length - 1;
              return <circle key={s.id} cx={x(i)} cy={y(s.values[i])} r="5" fill={s.color} stroke="#fff" strokeWidth="2" />;
            })}
            {ends.map((s) => <text key={s.id} x={W - m.r + 12} y={s.ey + 4} fontSize="12" fontWeight="600" fill={INK}>{s.label}</text>)}
          </svg>
          {hover !== null && (
            <div className="pointer-events-none absolute top-2 z-10 rounded-lg bg-ink px-3 py-2 text-xs text-white shadow"
              style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > days.length * 0.6 ? '-105%' : '8px'})` }}>
              <div className="mb-1 font-semibold">{fmtDate(days[hover].getTime(), { day: 'numeric', month: 'long' })}</div>
              {series.map((s) => (
                <div key={s.id} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}: <b className="tabular-nums">{fmtNum(s.values[hover])}</b></div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
