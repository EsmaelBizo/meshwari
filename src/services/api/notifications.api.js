import apiClient from './client';
import { normalizePaginatedResponse, unwrapApiResponse } from './response-utils';

export const NOTIFICATION_ENDPOINTS = {
  ROOT: '/notifications',
  UNREAD_COUNT: '/notifications/unread-count',
  PREFERENCES: '/notifications/preferences',
  MARK_READ: (id) => `/notifications/${encodeURIComponent(id)}/read`,
  READ_ALL: '/notifications/read-all',
};

/**
 * GET /notifications
 */
export async function listNotifications(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.unreadOnly !== undefined) query.unreadOnly = params.unreadOnly;

  const response = await apiClient.get(NOTIFICATION_ENDPOINTS.ROOT, {
    params: query,
  });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /notifications/unread-count
 */
export async function getUnreadNotificationCount() {
  const response = await apiClient.get(NOTIFICATION_ENDPOINTS.UNREAD_COUNT);
  const data = unwrapApiResponse(response);
  if (typeof data === 'number') return data;
  return Number(data?.count ?? data?.unreadCount ?? 0) || 0;
}

/**
 * GET /notifications/preferences
 */
export async function getNotificationPreferences() {
  const response = await apiClient.get(NOTIFICATION_ENDPOINTS.PREFERENCES);
  return unwrapApiResponse(response);
}

/**
 * PATCH /notifications/preferences
 * Body: { taskOffers?, taskStatus?, productUpdates? }
 */
export async function updateNotificationPreferences(payload) {
  const response = await apiClient.patch(
    NOTIFICATION_ENDPOINTS.PREFERENCES,
    payload
  );
  return unwrapApiResponse(response);
}

/**
 * PATCH /notifications/:id/read
 */
export async function markNotificationRead(id) {
  const response = await apiClient.patch(NOTIFICATION_ENDPOINTS.MARK_READ(id));
  return unwrapApiResponse(response);
}

/**
 * PATCH /notifications/read-all
 */
export async function markAllNotificationsRead() {
  const response = await apiClient.patch(NOTIFICATION_ENDPOINTS.READ_ALL);
  return unwrapApiResponse(response);
}
