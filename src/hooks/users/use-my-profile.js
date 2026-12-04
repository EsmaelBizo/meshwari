import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../services/api/query-keys';
import {
  changeMyPassword,
  getMyProfile,
  updateMyProfile,
} from '../../services/api/users.api';
import { useAuthStore } from '../../store/auth-store';

export function useMyProfile(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: QUERY_KEYS.users.me,
    queryFn: getMyProfile,
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (updated) => {
      if (updated) {
        updateUser({
          firstName: updated.firstName,
          lastName: updated.lastName,
          preferredLanguage: updated.preferredLanguage,
        });
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.me });
    },
  });
}

export function useChangeMyPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: changeMyPassword,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth.sessions });
    },
  });
}
