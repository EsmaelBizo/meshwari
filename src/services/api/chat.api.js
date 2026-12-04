import apiClient from './client';
import {
  extractList,
  normalizePaginatedResponse,
  unwrapApiResponse,
} from './response-utils';

export const CHAT_ENDPOINTS = {
  ROOMS: '/chat/rooms',
  MESSAGES: (taskId) => `/chat/tasks/${encodeURIComponent(taskId)}/messages`,
  READ: (taskId) => `/chat/tasks/${encodeURIComponent(taskId)}/read`,
};

/**
 * GET /chat/rooms
 */
export async function listChatRooms(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const response = await apiClient.get(CHAT_ENDPOINTS.ROOMS, { params: query });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /chat/tasks/:id/messages
 * Use beforeId OR afterId, never both.
 */
export async function listTaskMessages(taskId, params = {}) {
  const query = {};
  if (params.limit) query.limit = params.limit;
  if (params.beforeId) query.beforeId = params.beforeId;
  else if (params.afterId) query.afterId = params.afterId;

  const response = await apiClient.get(CHAT_ENDPOINTS.MESSAGES(taskId), {
    params: query,
  });
  const data = unwrapApiResponse(response);
  return {
    messages: extractList(data),
    raw: data,
  };
}

/**
 * POST /chat/tasks/:id/messages
 */
export async function sendTaskMessage(taskId, content) {
  const response = await apiClient.post(CHAT_ENDPOINTS.MESSAGES(taskId), {
    content: String(content || '').trim(),
  });
  return unwrapApiResponse(response);
}

/**
 * PATCH /chat/tasks/:id/read
 */
export async function markTaskMessagesRead(taskId) {
  const response = await apiClient.patch(CHAT_ENDPOINTS.READ(taskId));
  return unwrapApiResponse(response);
}
