import { useQuery } from '@tanstack/react-query';
import { getSessions } from '../../services/api/auth.api';
import { useAuthStore } from '../../store/auth-store';

export const AUTH_SESSIONS_QUERY_KEY = ['auth', 'sessions'];

export function useSessions(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: AUTH_SESSIONS_QUERY_KEY,
    queryFn: getSessions,
    enabled: Boolean(isAuthenticated) && (options.enabled ?? true),
    staleTime: 1000 * 30,
    retry: false,
  });
}

export default useSessions;
