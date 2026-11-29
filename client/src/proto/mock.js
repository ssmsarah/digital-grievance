import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Pretends to load data so every screen can show its loading / error / empty / no-permission state.
 * Add ?state=loading | empty | error | forbidden to any prototype URL to force that state.
 * (error only fails the first attempt, so "Try again" visibly works.)
 */
export function useMock(getData, { delay = 650, emptyValue = [] } = {}) {
  const [params] = useSearchParams();
  const forced = params.get('state');
  const [tick, setTick] = useState(0);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    setStatus('loading');
    if (forced === 'loading') return undefined;
    const id = setTimeout(() => {
      if (forced === 'error' && tick === 0) setStatus('error');
      else if (forced === 'forbidden') setStatus('forbidden');
      else setStatus('ready');
    }, delay);
    return () => clearTimeout(id);
  }, [forced, tick, delay]);

  return { status, retry: () => setTick((t) => t + 1), data: forced === 'empty' ? emptyValue : getData() };
}
