import { Icon } from './icons.jsx';

/**
 * Step indicator for multi-step forms (used by the citizen "file a grievance" flow).
 * steps: string[]; current: 0-based index. Completed steps show a tick, the current step is announced.
 */
export default function Stepper({ steps, current, label }) {
  return (
    <nav aria-label={label}>
      <ol className="flex items-start gap-2">
        {steps.map((s, i) => {
          const done = i < current; const now = i === current;
          return (
            <li key={s} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center" aria-current={now ? 'step' : undefined}>
              <span className="flex w-full items-center">
                <span className={`h-0.5 flex-1 ${i === 0 ? 'invisible' : done || now ? 'bg-navy-700' : 'bg-line'}`} />
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ${done ? 'border-navy-700 bg-navy-700 text-white' : now ? 'border-navy-700 bg-white text-navy-700' : 'border-line bg-white text-muted'}`}>
                  {done ? <Icon name="check" size={16} strokeWidth={3} /> : i + 1}
                </span>
                <span className={`h-0.5 flex-1 ${i === steps.length - 1 ? 'invisible' : done ? 'bg-navy-700' : 'bg-line'}`} />
              </span>
              <span className={`hidden text-xs sm:block ${now ? 'font-semibold text-ink' : 'text-muted'}`}>{s}</span>
              {now && <span className="text-xs font-semibold text-ink sm:hidden">{s}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
