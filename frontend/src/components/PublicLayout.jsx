import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import ScrollProgress from './ScrollProgress.jsx';
import FloatingActions from './FloatingActions.jsx';

export default function PublicLayout() {
  const { pathname } = useLocation();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollProgress />
      <Navbar />
      <main id="main" key={pathname} className="page-enter"><Outlet /></main>
      <Footer />
      <FloatingActions />
    </>
  );
}
