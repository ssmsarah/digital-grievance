import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { EN, NE } from './messages.js';

const Ctx = createContext(null);
const KEY = 'proto-lang';

/** Tiny i18n: t('key', { n: 3 }) looks up the active language, falls back to English, then to the key. */
export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try { return localStorage.getItem(KEY) === 'ne' ? 'ne' : 'en'; } catch { return 'en'; }
  });
  const setLang = useCallback((l) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch { /* storage can be blocked; the toggle still works for this visit */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang === 'ne' ? 'ne' : 'en'; return () => { document.documentElement.lang = 'en'; }; }, [lang]);

  const value = useMemo(() => {
    const dict = lang === 'ne' ? NE : EN;
    const t = (key, vars) => {
      let s = dict[key] ?? EN[key] ?? key;
      if (vars) Object.entries(vars).forEach(([k, v]) => { s = s.replaceAll(`{${k}}`, v); });
      return s;
    };
    /** Pick the right language from a { en, ne } object. */
    const pick = (o) => (o ? (lang === 'ne' ? o.ne || o.en : o.en) : '');
    const fmtNum = (n) => (lang === 'ne' ? Number(n).toLocaleString('ne-NP-u-nu-deva') : Number(n).toLocaleString('en-US'));
    const fmtDate = (ms, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
      new Date(ms).toLocaleDateString(lang === 'ne' ? 'ne-NP-u-nu-deva' : 'en-GB', opts);
    const fmtTime = (ms) => new Date(ms).toLocaleTimeString(lang === 'ne' ? 'ne-NP-u-nu-deva' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    return { lang, setLang, t, pick, fmtNum, fmtDate, fmtTime };
  }, [lang, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
