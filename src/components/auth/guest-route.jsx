import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store';
import { getDefaultRouteForRole } from './auth-navigation';

export function GuestRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
