import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '../../../constants/route-name';
import { useAuthStore } from '../../../store/auth-store';

/**
 * Guest boundary for /admin/login:
 * - Already authenticated ADMIN -> /admin/overview
 * - Authenticated non-ADMIN -> /admin/unauthorized
 * - Unauthenticated -> render /admin/login
 */
export function AdminGuestRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (isAuthenticated && user) {
    if (user.role === 'ADMIN') {
      return <Navigate to={ROUTES.ADMIN_OVERVIEW} replace />;
    }
    return <Navigate to={ROUTES.ADMIN_UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}

export default AdminGuestRoute;
