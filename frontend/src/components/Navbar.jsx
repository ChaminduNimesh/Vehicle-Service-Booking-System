import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Button from './Button.jsx';
import Icon from './Icon.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { useScrolled } from '../hooks/useScroll.js';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/book', label: 'Book' },
  { to: '/track', label: 'Track' },
];

/** Sticky navigation bar: turns into a compact frosted-glass bar after scrolling. */
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(24);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-in">
        <Link to="/" className="brand" aria-label="DriveCare Auto Service - home">
          <img src="/images/logo.png" alt="DriveCare Auto Service" />
        </Link>
        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <Button as={Link} to="/admin/login" variant="ghost" size="sm" className="hide-sm">Admin</Button>
          <Button as={Link} to="/book" size="sm">Book now</Button>
          <button className="icon-btn nav-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'x' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  );
}
