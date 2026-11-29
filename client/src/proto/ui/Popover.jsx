import { useEffect, useId, useRef, useState } from 'react';

/**
 * Button that opens a small panel (notifications, profile menu).
 * Closes on outside click or Esc, and returns focus to the button.
 */
export default function Popover({ button, children, align = 'right', label, className = '' }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const btn = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('mousedown', onDown); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button ref={btn} type="button" aria-haspopup="true" aria-expanded={open} aria-controls={id} aria-label={label} onClick={() => setOpen((o) => !o)} className={className}>{button}</button>
      {open && <div id={id} className={`absolute top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-white text-ink shadow-lg ${align === 'right' ? 'right-0' : 'left-0'}`}>{typeof children === 'function' ? children(() => setOpen(false)) : children}</div>}
    </div>
  );
}
