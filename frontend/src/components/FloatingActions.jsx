import { Link, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import Tooltip from './Tooltip.jsx';
import useScroll from '../hooks/useScroll.js';

const C = 2 * Math.PI * 20;

/** Floating elements: a "Book now" button that appears after the hero, and a back-to-top button with a progress ring. */
export default function FloatingActions() {
  const { y, pct } = useScroll();
  const { pathname } = useLocation();
  const showBook = y > 520 && pathname !== '/book';
  const showTop = y > 700;
  return (
    <div className="floaters">
      <Link to="/book" className={`fab ${showBook ? 'show' : ''}`} tabIndex={showBook ? 0 : -1} aria-hidden={!showBook}>
        <Icon name="calendar" size={18} /> Book now
      </Link>
      <Tooltip content="Back to top" placement="left">
        <button className={`to-top ${showTop ? 'show' : ''}`} aria-label="Back to top" tabIndex={showTop ? 0 : -1}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" className="ring-bg" /><circle cx="24" cy="24" r="20" className="ring" strokeDasharray={C} strokeDashoffset={C - (C * pct) / 100} /></svg>
          <Icon name="up" size={18} />
        </button>
      </Tooltip>
    </div>
  );
}
