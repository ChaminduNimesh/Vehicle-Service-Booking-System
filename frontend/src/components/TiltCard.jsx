import { useRef } from 'react';
import useReducedMotion from '../hooks/useReducedMotion.js';

/** Micro-interaction: the card tilts towards the mouse pointer. */
export default function TiltCard({ children, className = '', max = 7, ...rest }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const move = (e) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-6px)`;
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  return <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={leave} {...rest}>{children}</div>;
}
