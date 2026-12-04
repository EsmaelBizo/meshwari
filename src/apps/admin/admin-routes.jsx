import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../../constants/route-name';
import AdminGuestRoute from './components/admin-guest-route';
import AdminProtectedRoute from './components/admin-protected-route';
import AdminLayout from './layouts/admin-layout/admin-layout';
import AdminLoginPage from './pages/admin-login-page/admin-login-page';
import AdminUnauthorizedPage from './pages/admin-unauthorized-page/admin-unauthorized-page';
import FinanceQualityPage from './pages/finance-quality/finance-quality-page';
import OverviewPage from './pages/overview/overview-page';
import RequestsBookingPage from './pages/requests-booking/requests-booking-page';
import UsersAssistantsPage from './pages/users-assistants/users-assistants-page';

export function AdminRoutes() {
  return (
    <Routes>
      {/* Admin Login (Guest boundary) */}
      <Route element={<AdminGuestRoute />}>
        <Route path="login" element={<AdminLoginPage />} />
      </Route>

      {/* Authenticated non-admin boundary */}
      <Route path="unauthorized" element={<AdminUnauthorizedPage />} />

      {/* Protected Admin Console (ADMIN role only) */}
      <Route element={<AdminProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to={ROUTES.ADMIN_OVERVIEW} replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="requests" element={<RequestsBookingPage />} />
          <Route path="users" element={<UsersAssistantsPage />} />
          <Route path="finance-quality" element={<FinanceQualityPage />} />
        </Route>
      </Route>

      {/* Admin namespace fallback */}
      <Route path="*" element={<Navigate to={ROUTES.ADMIN_OVERVIEW} replace />} />
    </Routes>
  );
}

export default AdminRoutes;
