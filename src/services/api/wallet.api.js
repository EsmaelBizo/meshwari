import apiClient from './client';
import { normalizePaginatedResponse, unwrapApiResponse } from './response-utils';

export const WALLET_ENDPOINTS = {
  ROOT: '/wallet',
  TRANSACTIONS: '/wallet/transactions',
  SETTLEMENTS: '/wallet/settlements',
  ADMIN_SETTLEMENTS: '/wallet/settlements/admin',
  PAY_SETTLEMENT: (id) => `/wallet/settlements/${encodeURIComponent(id)}/pay`,
};

/**
 * GET /wallet
 */
export async function getMyWallet() {
  const response = await apiClient.get(WALLET_ENDPOINTS.ROOT);
  return unwrapApiResponse(response);
}

/**
 * GET /wallet/transactions
 * Query: page, limit, type (EARNING | COMMISSION | ...)
 */
export async function listWalletTransactions(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.type) query.type = params.type;

  const response = await apiClient.get(WALLET_ENDPOINTS.TRANSACTIONS, {
    params: query,
  });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * POST /wallet/settlements
 * amount is integer cents.
 */
export async function requestSettlement(amount) {
  const response = await apiClient.post(WALLET_ENDPOINTS.SETTLEMENTS, {
    amount: Math.round(Number(amount)),
  });
  return unwrapApiResponse(response);
}

/**
 * GET /wallet/settlements
 */
export async function listMySettlements(params = {}) {
  const query = {};
  if (params.status) query.status = params.status;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const response = await apiClient.get(WALLET_ENDPOINTS.SETTLEMENTS, {
    params: query,
  });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /wallet/settlements/admin (Admin)
 */
export async function listAdminSettlements(params = {}) {
  const query = {};
  if (params.status) query.status = params.status;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const response = await apiClient.get(WALLET_ENDPOINTS.ADMIN_SETTLEMENTS, {
    params: query,
  });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * PATCH /wallet/settlements/:id/pay (Admin)
 */
export async function paySettlement(id) {
  const response = await apiClient.patch(WALLET_ENDPOINTS.PAY_SETTLEMENT(id));
  return unwrapApiResponse(response);
}
