import { useEffect, useState } from 'react';

/** Current scroll position (px) and page progress (0-100). Updates are throttled with requestAnimationFrame. */
export default function useScroll() {
  const [s, setS] = useState({ y: 0, pct: 0 });
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      setS((p) => (Math.abs(p.y - y) < 1 ? p : { y, pct: max > 0 ? Math.min(100, (y / max) * 100) : 0 }));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return s;
}

/** True once the page is scrolled past `offset` px. Only re-renders when the boolean flips. */
export function useScrolled(offset = 24) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > offset);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [offset]);
  return scrolled;
}
