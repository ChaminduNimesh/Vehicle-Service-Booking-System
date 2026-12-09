import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import Tooltip from './Tooltip.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { initials } from '../utils/format.js';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true, title: 'Dashboard' },
  { to: '/admin/bookings', label: 'Bookings', icon: 'list', title: 'Bookings' },
  { to: '/admin/services', label: 'Services', icon: 'wrench', title: 'Service categories' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const current = NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to))) || NAV[0];

  const signOut = () => { logout(); toast.info('Signed out', 'See you soon.'); navigate('/admin/login'); };

  return (
    <div className="admin">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Link to="/" className="brand" aria-label="View website"><img src="/images/logo.png" alt="DriveCare Auto Service" /></Link>
        <nav aria-label="Admin">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `side-link ${isActive ? 'on' : ''}`}>
              <Icon name={n.icon} size={18} />{n.label}
            </NavLink>
          ))}
          <Link to="/" className="side-link"><Icon name="arrow" size={18} />View website</Link>
        </nav>
      </aside>
      {open && <div className="side-scrim" onClick={() => setOpen(false)} />}
      <div className="admin-main">
        <header className="topbar">
          <button className="icon-btn side-toggle" aria-label="Open menu" onClick={() => setOpen(true)}><Icon name="menu" /></button>
          <h1>{current.title}</h1>
          <div className="topbar-right">
            <ThemeToggle />
            <span className="user-chip"><span className="avatar">{initials(user?.username || 'A')}</span><span className="hide-sm">{user?.username}</span></span>
            <Tooltip content="Sign out" placement="bottom">
              <button className="icon-btn" aria-label="Sign out" onClick={signOut}><Icon name="logout" /></button>
            </Tooltip>
          </div>
        </header>
        <main key={pathname} className="admin-page page-enter"><Outlet /></main>
      </div>
    </div>
  );
}
