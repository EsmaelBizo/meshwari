import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../../constants/route-name';
import { useAuthStore } from '../../store/auth-store';
import { getDefaultRouteForRole } from './auth-navigation';

export function ProtectedRoute({ allowedRoles }) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
