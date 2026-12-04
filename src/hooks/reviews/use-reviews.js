import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../services/api/query-keys';
import { createReview, listAssistantReviews } from '../../services/api/reviews.api';
import { useAuthStore } from '../../store/auth-store';

export function useAssistantReviews(assistantId, params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.reviews.assistant(assistantId, params),
    queryFn: () => listAssistantReviews(assistantId, params),
    enabled: isAuthenticated && Boolean(assistantId) && (options.enabled ?? true),
    ...options,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
