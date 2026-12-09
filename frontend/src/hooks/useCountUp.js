import { useEffect, useState } from 'react';
import useReducedMotion from './useReducedMotion.js';

/** Animates a number from 0 to `target` (ease-out) once `start` becomes true. */
export default function useCountUp(target, { duration = 1100, start = true } = {}) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return undefined;
    if (reduced || duration <= 0) { setValue(target); return undefined; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / duration);
      setValue(Math.round(target * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, start, reduced]);
  return value;
}
