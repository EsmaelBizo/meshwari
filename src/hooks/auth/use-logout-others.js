import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logoutOthers } from '../../services/api/auth.api';
import { AUTH_SESSIONS_QUERY_KEY } from './use-sessions';

export function useLogoutOthers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => logoutOthers(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTH_SESSIONS_QUERY_KEY });
    },
  });
}

export default useLogoutOthers;
