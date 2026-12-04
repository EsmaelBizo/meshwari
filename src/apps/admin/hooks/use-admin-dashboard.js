import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../services/api/query-keys';
import { getUserById, listUsers } from '../../../services/api/users.api';
import {
  listAdminSettlements,
  paySettlement,
} from '../../../services/api/wallet.api';
import { useAuthStore } from '../../../store/auth-store';
import {
  getAdminAccountsSummary,
  getAdminFinanceSummary,
  getAdminOperationsSummary,
  getAdminOverview,
  getAdminQuality,
  getAdminSettlementsSummary,
  listAdminAccounts,
  listAdminFinanceTransactions,
  listAdminOperationsRequests,
} from '../services/admin-dashboard.api';

export function useAdminOverview(days = 30, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.overview(days),
    queryFn: () => getAdminOverview(days),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminOperationsSummary(days = 30, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.operationsSummary(days),
    queryFn: () => getAdminOperationsSummary(days),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminOperationsRequests(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.operationsRequests(params),
    queryFn: () => listAdminOperationsRequests(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminAccountsSummary(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.accountsSummary,
    queryFn: getAdminAccountsSummary,
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminAccounts(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.accounts(params),
    queryFn: () => listAdminAccounts(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminFinanceSummary(days = 30, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.financeSummary(days),
    queryFn: () => getAdminFinanceSummary(days),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminFinanceTransactions(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.financeTransactions(params),
    queryFn: () => listAdminFinanceTransactions(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminSettlementsSummary(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.settlementsSummary,
    queryFn: getAdminSettlementsSummary,
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminQuality(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.admin.quality(params),
    queryFn: () => getAdminQuality(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminSettlementsList(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.wallet.adminSettlements(params),
    queryFn: () => listAdminSettlements(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function usePaySettlement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: paySettlement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'finance'] });
    },
  });
}

export function useAdminUsersList(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.users.list(params),
    queryFn: () => listUsers(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAdminUserDetail(id, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.users.detail(id),
    queryFn: () => getUserById(id),
    enabled: isAuthenticated && Boolean(id) && (options.enabled ?? true),
    ...options,
  });
}
