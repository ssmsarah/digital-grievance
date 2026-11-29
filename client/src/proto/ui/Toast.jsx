import { createContext, useCallback, useContext, useState } from 'react';
import { Icon } from './icons.jsx';
import { useI18n } from '../i18n.jsx';

const Ctx = createContext(null);
const TONE = { ok: ['checkCircle', 'text-ok-fg'], danger: ['alert', 'text-danger-fg'], info: ['info', 'text-info-fg'] };
let id = 0;

/** Wrap the app once, then call useToast()({ tone, message }). Toasts announce themselves politely and dismiss after 6s. */
export function ToastProvider({ children }) {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const dismiss = useCallback((i) => setItems((all) => all.filter((x) => x.id !== i)), []);
  const push = useCallback(({ tone = 'ok', message }) => {
    const n = ++id;
    setItems((all) => [...all, { id: n, tone, message }]);
    setTimeout(() => dismiss(n), 6000);
  }, [dismiss]);

  return (
    <Ctx.Provider value={push}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end">
        {items.map((it) => {
          const [icon, cls] = TONE[it.tone];
          return (
            <div key={it.id} className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-lg">
              <Icon name={icon} className={`mt-0.5 ${cls}`} />
              <p className="flex-1 text-sm text-ink">{it.message}</p>
              <button type="button" onClick={() => dismiss(it.id)} aria-label={t('common.dismiss')} className="-m-1 rounded p-1 text-muted hover:bg-tint"><Icon name="x" size={16} /></button>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
