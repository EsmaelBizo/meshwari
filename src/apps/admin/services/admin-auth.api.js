import apiClient from '../../../services/api/client';
import { ApiError } from '../../../services/api/error-handler';

export const ADMIN_AUTH_ENDPOINTS = {
  BLOCK_USER: (id) => `/auth/block/${encodeURIComponent(id)}`,
  UNBAN_USER: (id) => `/auth/unban/${encodeURIComponent(id)}`,
};

/**
 * PATCH /auth/block/:id
 * Requires ADMIN access token (attached automatically by apiClient interceptor).
 */
export async function blockUserAccount(userId) {
  const cleanId = String(userId || '').trim();
  if (!cleanId) {
    throw new ApiError({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      messageKey: 'common:errors.validation',
    });
  }

  const response = await apiClient.patch(ADMIN_AUTH_ENDPOINTS.BLOCK_USER(cleanId));
  return response?.data;
}

/**
 * PATCH /auth/unban/:id
 * Requires ADMIN access token (attached automatically by apiClient interceptor).
 */
export async function unbanUserAccount(userId) {
  const cleanId = String(userId || '').trim();
  if (!cleanId) {
    throw new ApiError({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      messageKey: 'common:errors.validation',
    });
  }

  const response = await apiClient.patch(ADMIN_AUTH_ENDPOINTS.UNBAN_USER(cleanId));
  return response?.data;
}
