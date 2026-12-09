import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Only lets a logged-in admin through; everyone else is sent to the login page and returned afterwards. */
export default function ProtectedRoute() {
  const { isAuth } = useAuth();
  const loc = useLocation();
  return isAuth ? <Outlet /> : <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;
}
