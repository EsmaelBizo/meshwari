import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../services/api/query-keys';
import {
  approveVerification,
  forceVerifyAssistant,
  getMyVerificationStatus,
  listVerificationRequests,
  rejectVerification,
  submitVerification,
} from '../../services/api/verification.api';
import { useAuthStore } from '../../store/auth-store';

export function useMyVerificationStatus(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.verification.me,
    queryFn: getMyVerificationStatus,
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useSubmitVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitVerification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.verification.me });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.me });
    },
  });
}

export function useVerificationRequests(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.verification.list(params),
    queryFn: () => listVerificationRequests(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useApproveVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveVerification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verification'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'accounts'] });
    },
  });
}

export function useRejectVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => rejectVerification(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verification'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'accounts'] });
    },
  });
}

export function useForceVerifyAssistant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: forceVerifyAssistant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verification'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'accounts'] });
    },
  });
}
