import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../services/api/query-keys';
import {
  getMyWallet,
  listMySettlements,
  listWalletTransactions,
  requestSettlement,
} from '../../services/api/wallet.api';
import { useAuthStore } from '../../store/auth-store';

export function useMyWallet(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.wallet.me,
    queryFn: getMyWallet,
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useWalletTransactions(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.wallet.transactions(params),
    queryFn: () => listWalletTransactions(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useMySettlements(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.wallet.settlements(params),
    queryFn: () => listMySettlements(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useRequestSettlement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amountCents) => requestSettlement(amountCents),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
}
