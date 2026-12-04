import apiClient from './client';
import { normalizePaginatedResponse, unwrapApiResponse } from './response-utils';

export const SUPPORT_TICKET_ENDPOINTS = {
  ROOT: '/support-tickets',
  DETAIL: (id) => `/support-tickets/${encodeURIComponent(id)}`,
  STATUS: (id) => `/support-tickets/${encodeURIComponent(id)}/status`,
};

/**
 * POST /support-tickets
 * Topic: BOOKING | PAYMENT | ACCOUNT | OTHER
 */
export async function createSupportTicket({ topic = 'OTHER', message }) {
  const response = await apiClient.post(SUPPORT_TICKET_ENDPOINTS.ROOT, {
    topic,
    message: String(message || '').trim(),
  });
  return unwrapApiResponse(response);
}

/**
 * GET /support-tickets
 * Query: page, limit, status (OPEN | ANSWERED | CLOSED)
 */
export async function listSupportTickets(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.status) query.status = params.status;

  const response = await apiClient.get(SUPPORT_TICKET_ENDPOINTS.ROOT, {
    params: query,
  });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /support-tickets/:id
 */
export async function getSupportTicketById(id) {
  const response = await apiClient.get(SUPPORT_TICKET_ENDPOINTS.DETAIL(id));
  return unwrapApiResponse(response);
}

/**
 * PATCH /support-tickets/:id/status (Admin)
 */
export async function updateSupportTicketStatus(id, status) {
  const response = await apiClient.patch(SUPPORT_TICKET_ENDPOINTS.STATUS(id), {
    status,
  });
  return unwrapApiResponse(response);
}
