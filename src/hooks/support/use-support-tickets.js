import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../services/api/query-keys';
import {
  createSupportTicket,
  getSupportTicketById,
  listSupportTickets,
  updateSupportTicketStatus,
} from '../../services/api/support-tickets.api';
import { useAuthStore } from '../../store/auth-store';

export function useSupportTickets(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.supportTickets.list(params),
    queryFn: () => listSupportTickets(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useSupportTicketDetail(id, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.supportTickets.detail(id),
    queryFn: () => getSupportTicketById(id),
    enabled: isAuthenticated && Boolean(id) && (options.enabled ?? true),
    ...options,
  });
}

export function useCreateSupportTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSupportTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-tickets'] });
    },
  });
}

export function useUpdateSupportTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => updateSupportTicketStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-tickets'] });
    },
  });
}
