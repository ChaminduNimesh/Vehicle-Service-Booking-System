import { useEffect, useRef } from 'react';
import useReducedMotion from './useReducedMotion.js';

/**
 * Parallax scrolling without re-rendering React: the element is moved directly with a transform.
 * speed > 0 moves slower than the page (background feel), speed < 0 moves faster (foreground feel).
 */
export default function useParallax(speed = 0.2) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.parentElement ? el.parentElement.getBoundingClientRect() : el.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, [speed, reduced]);
  return ref;
}
