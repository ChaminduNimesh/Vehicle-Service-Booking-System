import useInView from '../hooks/useInView.js';
import Tooltip from './Tooltip.jsx';

/** Animated bar chart. Bars grow when it scrolls into view; hover/focus a bar for its value. */
export default function BarChart({ data, unit = 'bookings' }) {
  const [ref, inView] = useInView({ threshold: 0.3 });
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div ref={ref} className={`bars ${inView ? 'in' : ''}`} role="img" aria-label={`Bar chart: ${data.map((d) => `${d.label} ${d.value}`).join(', ')}`}>
      {data.map((d, i) => (
        <div key={d.label} className="bar-col">
          <b>{d.value}</b>
          <Tooltip content={`${d.label}: ${d.value} ${unit}`}>
            <span className="bar" tabIndex={0} style={{ '--h': `${(d.value / max) * 100}%`, '--i': i }} />
          </Tooltip>
          <small>{d.label}</small>
        </div>
      ))}
    </div>
  );
}
