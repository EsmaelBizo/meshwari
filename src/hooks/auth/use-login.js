import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login } from '../../services/api/auth.api';
import { useAuthStore } from '../../store/auth-store';

export function useLogin() {
  const queryClient = useQueryClient();
  const setAuthSession = useAuthStore((state) => state.setAuthSession);

  return useMutation({
    mutationFn: async ({ phone, password, rememberMe = false }) => {
      const data = await login({ phone, password });
      return { data, rememberMe };
    },
    onSuccess: ({ data, rememberMe }) => {
      queryClient.clear();
      setAuthSession({
        user: data.user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn,
        rememberMe,
      });
    },
  });
}

export default useLogin;
