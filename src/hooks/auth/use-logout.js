import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logout } from '../../services/api/auth.api';
import { useAuthStore } from '../../store/auth-store';

export function useLogout() {
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: async () => {
      let serverLoggedOut = false;
      let serverError = null;

      try {
        await logout();
        serverLoggedOut = true;
      } catch (error) {
        serverError = error;
      } finally {
        clearSession();
        queryClient.clear();
      }

      return { serverLoggedOut, serverError };
    },
  });
}

export default useLogout;
