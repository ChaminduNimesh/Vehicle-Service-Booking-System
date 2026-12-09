import useInView from '../hooks/useInView.js';

const R = 52;
const C = 2 * Math.PI * R;

/** Animated donut chart with a legend. segments: [{ label, value, color }] */
export default function Donut({ segments, total }) {
  const [ref, inView] = useInView({ threshold: 0.3 });
  const sum = segments.reduce((s, x) => s + x.value, 0) || 1;
  let acc = 0;
  return (
    <div ref={ref} className={`donut ${inView ? 'in' : ''}`}>
      <svg viewBox="0 0 140 140" role="img" aria-label={`Status split: ${segments.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
        <circle cx="70" cy="70" r={R} className="donut-bg" />
        {segments.map((s) => {
          const len = (s.value / sum) * C;
          const el = (
            <circle key={s.label} cx="70" cy="70" r={R} fill="none" stroke={s.color} strokeWidth="16" transform="rotate(-90 70 70)"
              strokeDasharray={`${inView ? len : 0} ${C}`} strokeDashoffset={-acc} className="donut-seg" />
          );
          acc += len;
          return el;
        })}
        <text x="70" y="68" textAnchor="middle" className="donut-total">{total}</text>
        <text x="70" y="86" textAnchor="middle" className="donut-sub">bookings</text>
      </svg>
      <ul className="legend">
        {segments.map((s) => <li key={s.label}><i style={{ background: s.color }} />{s.label}<b>{s.value}</b></li>)}
      </ul>
    </div>
  );
}
