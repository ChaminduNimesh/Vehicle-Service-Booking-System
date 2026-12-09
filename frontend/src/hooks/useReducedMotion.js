import { useEffect, useState } from 'react';

const query = '(prefers-reduced-motion: reduce)';
const get = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches;

/** True when the visitor asked their OS for less motion. Animated helpers respect this. */
export default function useReducedMotion() {
  const [reduced, setReduced] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}
