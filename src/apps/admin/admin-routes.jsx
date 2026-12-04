import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import MascotLoader from '../../components/shared/mascot-loader/mascot-loader';
import { ROUTES } from '../../constants/route-name';
import AdminGuestRoute from './components/admin-guest-route';
import AdminProtectedRoute from './components/admin-protected-route';
import AdminLayout from './layouts/admin-layout/admin-layout';

const AdminLoginPage = lazy(() =>
  import('./pages/admin-login-page/admin-login-page')
);
const AdminUnauthorizedPage = lazy(() =>
  import('./pages/admin-unauthorized-page/admin-unauthorized-page')
);
const CategoriesSupportPage = lazy(() =>
  import('./pages/categories-support/categories-support-page')
);
const FinanceQualityPage = lazy(() =>
  import('./pages/finance-quality/finance-quality-page')
);
const OverviewPage = lazy(() => import('./pages/overview/overview-page'));
const RequestsBookingPage = lazy(() =>
  import('./pages/requests-booking/requests-booking-page')
);
const UsersAssistantsPage = lazy(() =>
  import('./pages/users-assistants/users-assistants-page')
);

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center p-8">
      <MascotLoader isLoading size="large" />
    </div>
  );
}

export function AdminRoutes() {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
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
            <Route path="categories-support" element={<CategoriesSupportPage />} />
            <Route path="finance-quality" element={<FinanceQualityPage />} />
          </Route>
        </Route>

        {/* Admin namespace fallback */}
        <Route path="*" element={<Navigate to={ROUTES.ADMIN_OVERVIEW} replace />} />
      </Routes>
    </Suspense>
  );
}

export default AdminRoutes;
