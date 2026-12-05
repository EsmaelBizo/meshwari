import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  approvePayment,
  listPayments,
  rejectPayment,
  submitTaskPaymentProof,
} from '../../services/api/payments.api';
import { QUERY_KEYS } from '../../services/api/query-keys';
import { useAuthStore } from '../../store/auth-store';
import { markTaskPaymentPending } from '../../utils/pending-payments';

export function useSubmitTaskPaymentProof(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => submitTaskPaymentProof(taskId, payload),
    onSuccess: (created, variables) => {
      if (taskId) {
        markTaskPaymentPending(taskId, {
          paymentId: created?.id ?? null,
          status: created?.status || 'PENDING',
          bookingReference: `MW-${taskId}`,
          transferReference:
            created?.transferReference || variables?.transferReference || '',
          receiptFileName: variables?.proof?.name || '',
          submittedAtIso: created?.createdAt || new Date().toISOString(),
        });
      }
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      if (taskId) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
      }
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

export function usePaymentsList(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.payments.list(params),
    queryFn: () => listPayments(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useApprovePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approvePayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'finance'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useRejectPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => rejectPayment(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'finance'] });
    },
  });
}
