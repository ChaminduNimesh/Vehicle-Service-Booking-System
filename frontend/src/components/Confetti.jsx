const COLORS = ['#2563eb', '#38bdf8', '#22c58b', '#fbbf24', '#f87171', '#a78bfa'];

/** One-shot celebration burst (pure CSS) shown after a successful booking. */
export default function Confetti({ count = 26 }) {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ '--x': `${(Math.sin(i * 12.9898) * 140).toFixed(0)}px`, '--y': `${-80 - ((i * 37) % 120)}px`, '--r': `${(i * 83) % 360}deg`, '--c': COLORS[i % COLORS.length], '--d': `${(i % 6) * 40}ms` }} />
      ))}
    </div>
  );
}
