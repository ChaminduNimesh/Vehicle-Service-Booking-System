import { useEffect, useRef } from 'react';

/** useKeyPress('k', handler, { ctrl: true }) -> Ctrl/Cmd + K */
export default function useKeyPress(key, handler, { ctrl = false } = {}) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const on = (e) => {
      if (e.key.toLowerCase() !== key.toLowerCase()) return;
      if (ctrl !== (e.ctrlKey || e.metaKey)) return;
      ref.current(e);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [key, ctrl]);
}
