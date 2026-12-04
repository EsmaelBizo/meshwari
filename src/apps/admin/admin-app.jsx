import AdminRoutes from './admin-routes';

/**
 * Dedicated Meshwari Admin Dashboard Application entry point.
 * Mounted under /admin/* inside the shared Meshwari repository,
 * reusing ThemeProvider, QueryClientProvider, i18next, and auth infrastructure.
 */
export function AdminApp() {
  return <AdminRoutes />;
}

export default AdminApp;
