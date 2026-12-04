import apiClient from '../../../services/api/client';
import {
  normalizePaginatedResponse,
  unwrapApiResponse,
} from '../../../services/api/response-utils';

export const ADMIN_DASHBOARD_ENDPOINTS = {
  ANALYTICS_OVERVIEW: '/admin/analytics/overview',
  OPERATIONS_SUMMARY: '/admin/operations/summary',
  OPERATIONS_REQUESTS: '/admin/operations/requests',
  ACCOUNTS_SUMMARY: '/admin/accounts/summary',
  ACCOUNTS: '/admin/accounts',
  FINANCE_SUMMARY: '/admin/finance/summary',
  FINANCE_TRANSACTIONS: '/admin/finance/transactions',
  SETTLEMENTS_SUMMARY: '/admin/finance/settlements/summary',
  QUALITY: '/admin/quality',
};

/**
 * GET /admin/analytics/overview?days=30
 */
export async function getAdminOverview(days = 30) {
  const response = await apiClient.get(
    ADMIN_DASHBOARD_ENDPOINTS.ANALYTICS_OVERVIEW,
    { params: { days } }
  );
  return unwrapApiResponse(response);
}

/**
 * GET /admin/operations/summary?days=30
 */
export async function getAdminOperationsSummary(days = 30) {
  const response = await apiClient.get(
    ADMIN_DASHBOARD_ENDPOINTS.OPERATIONS_SUMMARY,
    { params: { days } }
  );
  return unwrapApiResponse(response);
}

/**
 * GET /admin/operations/requests
 * Query: page, limit, status, categoryId, area, search
 */
export async function listAdminOperationsRequests(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.status) query.status = params.status;
  if (params.categoryId) query.categoryId = params.categoryId;
  if (params.area) query.area = params.area;
  if (params.search) query.search = params.search;

  const response = await apiClient.get(
    ADMIN_DASHBOARD_ENDPOINTS.OPERATIONS_REQUESTS,
    { params: query }
  );
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /admin/accounts/summary
 */
export async function getAdminAccountsSummary() {
  const response = await apiClient.get(
    ADMIN_DASHBOARD_ENDPOINTS.ACCOUNTS_SUMMARY
  );
  return unwrapApiResponse(response);
}

/**
 * GET /admin/accounts
 * Query: page, limit, role, status, verificationStatus, search
 */
export async function listAdminAccounts(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.role) query.role = params.role;
  if (params.status) query.status = params.status;
  if (params.verificationStatus) {
    query.verificationStatus = params.verificationStatus;
  }
  if (params.search) query.search = params.search;

  const response = await apiClient.get(ADMIN_DASHBOARD_ENDPOINTS.ACCOUNTS, {
    params: query,
  });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /admin/finance/summary?days=30
 */
export async function getAdminFinanceSummary(days = 30) {
  const response = await apiClient.get(
    ADMIN_DASHBOARD_ENDPOINTS.FINANCE_SUMMARY,
    { params: { days } }
  );
  return unwrapApiResponse(response);
}

/**
 * GET /admin/finance/transactions
 * Query: page, limit, type
 */
export async function listAdminFinanceTransactions(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.type) query.type = params.type;

  const response = await apiClient.get(
    ADMIN_DASHBOARD_ENDPOINTS.FINANCE_TRANSACTIONS,
    { params: query }
  );
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /admin/finance/settlements/summary
 */
export async function getAdminSettlementsSummary() {
  const response = await apiClient.get(
    ADMIN_DASHBOARD_ENDPOINTS.SETTLEMENTS_SUMMARY
  );
  return unwrapApiResponse(response);
}

/**
 * GET /admin/quality
 * Query: page, limit
 */
export async function getAdminQuality(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const response = await apiClient.get(ADMIN_DASHBOARD_ENDPOINTS.QUALITY, {
    params: query,
  });
  return unwrapApiResponse(response);
}
