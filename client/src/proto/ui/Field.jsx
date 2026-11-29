import { Children, cloneElement, isValidElement, useId } from 'react';

const base = 'w-full min-h-11 rounded-xl border bg-white px-3 text-sm text-ink placeholder:text-muted/80 disabled:bg-tint disabled:text-muted';
const state = (err) => (err ? 'border-danger-fg' : 'border-line hover:border-navy-700/50');

/**
 * Label + control + hint/error, wired together for screen readers.
 * The child control receives id, aria-describedby and aria-invalid automatically.
 */
export function Field({ label, hint, error, required, children, className = '' }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  const child = Children.only(children);
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}{required && <span className="text-danger-fg" aria-hidden="true"> *</span>}
      </label>
      {isValidElement(child) ? cloneElement(child, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, required }) : child}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1 text-xs font-medium text-danger-fg">{error}</p>}
    </div>
  );
}

export const Input = ({ error, className = '', ...p }) => <input className={`${base} ${state(error)} ${className}`} {...p} />;
export const Select = ({ error, className = '', children, ...p }) => <select className={`${base} ${state(error)} ${className}`} {...p}>{children}</select>;
export const Textarea = ({ error, className = '', rows = 4, ...p }) => <textarea rows={rows} className={`${base} min-h-24 py-2 ${state(error)} ${className}`} {...p} />;

export function Checkbox({ label, className = '', ...p }) {
  return (
    <label className={`inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink ${className}`}>
      <input type="checkbox" className="h-5 w-5 rounded border-line accent-[#1f3b8a]" {...p} />{label}
    </label>
  );
}
