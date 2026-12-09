import useInView from '../hooks/useInView.js';
import useCountUp from '../hooks/useCountUp.js';

/** Number that counts up when it scrolls into view. */
export default function CountUp({ value, suffix = '', duration = 1100, className = '' }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  const n = useCountUp(Number(value) || 0, { duration, start: inView });
  return <span ref={ref} className={className}>{n}{suffix}</span>;
}
