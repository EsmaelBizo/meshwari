import { useMutation } from '@tanstack/react-query';
import { refreshTokens } from '../../services/api/auth.api';

export function useRefresh() {
  return useMutation({
    mutationFn: () => refreshTokens(),
  });
}

export default useRefresh;
