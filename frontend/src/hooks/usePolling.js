import { useEffect, useRef } from 'react';

/** Calls `fn` every `ms` milliseconds while `enabled` (and the tab is visible). */
export default function usePolling(fn, ms = 15000, enabled = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!enabled) return undefined;
    const id = setInterval(() => { if (document.visibilityState !== 'hidden') ref.current(); }, ms);
    return () => clearInterval(id);
  }, [ms, enabled]);
}
