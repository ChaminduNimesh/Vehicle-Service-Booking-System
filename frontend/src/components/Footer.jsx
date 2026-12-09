import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-in">
        <div>
          <img src="/images/logo.png" alt="DriveCare Auto Service" height="52" />
          <p className="mu">Online vehicle service booking, from request to completion.</p>
        </div>
        <nav aria-label="Footer" className="footer-links">
          <Link to="/">Home</Link><Link to="/services">Services</Link><Link to="/book">Book</Link><Link to="/track">Track</Link><Link to="/admin/login">Admin</Link>
        </nav>
        <small className="mu">© {new Date().getFullYear()} DriveCare Auto Service. All rights reserved.</small>
      </div>
    </footer>
  );
}
