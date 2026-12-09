import Icon from './Icon.jsx';

/** Wizard progress indicator with an animated connecting line. */
export default function Stepper({ steps, current }) {
  return (
    <ol className="stepper" style={{ '--p': current / (steps.length - 1) }} aria-label="Booking progress">
      {steps.map((s, i) => (
        <li key={s} className={i < current ? 'done' : i === current ? 'active' : ''} aria-current={i === current ? 'step' : undefined}>
          <span className="dot">{i < current ? <Icon name="check" size={14} strokeWidth={3} /> : i + 1}</span>
          <span className="label">{s}</span>
        </li>
      ))}
    </ol>
  );
}
