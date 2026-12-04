import { useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import ScrollToTop from '../components/shared/scroll-to-top';
import { ROUTES } from '../constants/route-name';
import { ThemeProvider } from '../context/theme-context';
import { registerAuthFailureHandler } from '../services/api/client';
import AppRoutes from './appRoutes';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AuthFailureBridge() {
  const navigate = useNavigate();
  const location = useLocation();
  const client = useQueryClient();

  useEffect(() => {
    registerAuthFailureHandler(() => {
      client.clear();
      const isAdminPath = location.pathname.startsWith(ROUTES.ADMIN_ROOT);
      const targetLogin = isAdminPath ? ROUTES.ADMIN_LOGIN : ROUTES.LOGIN;
      if (location.pathname !== targetLogin) {
        navigate(targetLogin, {
          replace: true,
          state: { sessionExpired: true },
        });
      }
    });

    return () => registerAuthFailureHandler(null);
  }, [client, location.pathname, navigate]);

  return null;
}

export function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthFailureBridge />
          <ScrollToTop />
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
