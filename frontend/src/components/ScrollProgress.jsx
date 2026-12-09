import useScroll from '../hooks/useScroll.js';

/** Thin bar at the top of the page showing how far the visitor has scrolled. */
export default function ScrollProgress() {
  const { pct } = useScroll();
  return <div className="scroll-progress" role="presentation" style={{ transform: `scaleX(${pct / 100})` }} />;
}
