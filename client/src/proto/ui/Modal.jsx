import { useEffect, useId, useRef } from 'react';
import Button from './Button.jsx';
import { Icon } from './icons.jsx';
import { useI18n } from '../i18n.jsx';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Accessible dialog: focus moves in, Tab stays inside, Esc and the backdrop close it,
 * and focus returns to whatever opened it.
 */
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const titleId = useId();
  // Callers pass a new onClose on every render; keeping it in a ref stops the effect
  // below from re-running (and pulling focus out of the field being typed in).
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const node = ref.current;
    (node.querySelector('[data-autofocus]') || node.querySelector(FOCUSABLE))?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); }
      if (e.key !== 'Tab') return;
      const items = [...node.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0]; const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; opener?.focus?.(); };
  }, [open]);

  if (!open) return null;
  const width = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }[size];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} className={`relative flex max-h-[90vh] w-full flex-col rounded-t-xl bg-white shadow-xl sm:rounded-xl ${width}`}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="-m-2 rounded-lg p-2 text-muted hover:bg-tint"><Icon name="x" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

/** Confirmation for anything hard to undo. Say what will happen, name the action on the button. */
export function ConfirmDialog({ open, onCancel, onConfirm, title, body, confirmLabel, tone = 'danger', children }) {
  const { t } = useI18n();
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm"
      footer={<>
        <Button variant="secondary" onClick={onCancel} data-autofocus={tone === "danger" ? true : undefined}>{t("common.cancel")}</Button>
        <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm} data-autofocus={tone === "danger" ? undefined : true}>{confirmLabel}</Button>
      </>}>
      {body && <p className="text-sm text-ink">{body}</p>}
      {children}
    </Modal>
  );
}
