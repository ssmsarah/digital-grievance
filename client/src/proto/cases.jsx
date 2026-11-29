import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { INITIAL_CASES } from './data.js';

const Ctx = createContext(null);
let seq = 100;
const ev = (kind, titleKey, body = '', internal = false, vars) => ({ id: `e${++seq}`, kind, at: Date.now(), titleKey, vars, body, internal });

/**
 * In-memory case store shared by the overview, queue and detail screens.
 * Every action also appends an entry to the case timeline, like the real system would.
 * Reloading the page resets it to the sample data.
 */
export function CasesProvider({ children }) {
  const [cases, setCases] = useState(INITIAL_CASES);

  const patch = useCallback((ids, fn) => {
    const set = new Set(Array.isArray(ids) ? ids : [ids]);
    setCases((all) => all.map((c) => (set.has(c.id) ? fn(c) : c)));
  }, []);

  const api = useMemo(() => ({
    cases,
    get: (id) => cases.find((c) => c.id === id),
    reply: (id, text) => patch(id, (c) => ({ ...c, status: c.status === 'pending' ? 'in_progress' : c.status, timeline: [...c.timeline, ev('reply', 'tl.reply', text)] })),
    note: (id, text) => patch(id, (c) => ({ ...c, timeline: [...c.timeline, ev('note', 'tl.note', text, true)] })),
    route: (ids, deptId) => patch(ids, (c) => ({ ...c, deptId, timeline: [...c.timeline, ev('status', 'tl.routed', '', false, { deptId })] })),
    setStatus: (ids, status, note = '') => patch(ids, (c) => ({
      ...c, status, escalated: status === 'resolved' || status === 'closed' ? false : c.escalated,
      resolvedAt: status === 'resolved' || status === 'closed' ? Date.now() : null,
      timeline: [...c.timeline, ev('status', { in_progress: 'tl.in_progress', pending: 'tl.pending', resolved: 'tl.resolved', closed: 'tl.closed' }[status], note)],
    })),
    escalate: (id, note = '') => patch(id, (c) => ({ ...c, escalated: true, timeline: [...c.timeline, ev('status', 'tl.escalated', note)] })),
    reopen: (id, note = '') => patch(id, (c) => ({ ...c, status: 'in_progress', resolvedAt: null, timeline: [...c.timeline, ev('status', 'tl.reopened', note)] })),
  }), [cases, patch]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useCases = () => useContext(Ctx);
