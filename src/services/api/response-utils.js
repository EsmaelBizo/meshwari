import apiClient from './client';
import { ApiError } from './error-handler';

/**
 * Unwraps the standard NestJS `{ success: true, data: ... }` envelope.
 */
export function unwrapApiResponse(response) {
  const body = response?.data;
  if (!body || typeof body !== 'object' || body.success === false) {
    throw new ApiError({
      statusCode: response?.status || 500,
      code: 'INVALID_RESPONSE',
      messageKey: 'common:errors.generic',
    });
  }
  return body.data !== undefined ? body.data : body;
}

/**
 * Extracts an array from either a direct array or a paginated envelope
 * (matches the Postman collection's `list(d)` helper).
 */
export function extractList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.messages)) return data.messages;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.rows)) return data.rows;
  return [];
}

/**
 * Normalizes paginated responses into `{ items, total, page, limit, totalPages }`.
 */
export function normalizePaginatedResponse(data, { page = 1, limit = 10 } = {}) {
  const items = extractList(data);
  const meta = (data && typeof data === 'object' ? data.meta || data : {}) || {};
  const resolvedPage = Number(meta.page ?? page) || 1;
  const resolvedLimit = Number(meta.limit ?? limit) || 10;
  const resolvedTotal = Number(meta.total ?? meta.totalItems ?? items.length) || 0;
  const resolvedTotalPages =
    Number(meta.totalPages ?? Math.max(1, Math.ceil(resolvedTotal / resolvedLimit))) || 1;

  return {
    items,
    total: resolvedTotal,
    page: resolvedPage,
    limit: resolvedLimit,
    totalPages: resolvedTotalPages,
    raw: data,
  };
}

/**
 * Fetches an authenticated binary/image endpoint as a Blob object URL.
 * Caller is responsible for revoking the returned URL via URL.revokeObjectURL().
 */
export async function fetchProtectedImageBlobUrl(endpoint) {
  const response = await apiClient.get(endpoint, {
    responseType: 'blob',
  });
  return URL.createObjectURL(response.data);
}
