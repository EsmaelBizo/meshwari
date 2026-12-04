import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../../../constants/route-name';
import { useAuthStore } from '../../../store/auth-store';

/**
 * Authorization boundary for the Admin Dashboard application.
 * - Unauthenticated users -> /admin/login
 * - Authenticated non-ADMIN users (CLIENT / ASSISTANT) -> /admin/unauthorized
 * - Authenticated ADMIN users -> render child admin routes
 */
export function AdminProtectedRoute() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={ROUTES.ADMIN_LOGIN}
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to={ROUTES.ADMIN_UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}

export default AdminProtectedRoute;
