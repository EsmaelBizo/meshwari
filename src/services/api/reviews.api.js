import apiClient from './client';
import { normalizePaginatedResponse, unwrapApiResponse } from './response-utils';

export const REVIEW_ENDPOINTS = {
  ROOT: '/reviews',
  BY_ASSISTANT: (assistantId) =>
    `/reviews/assistant/${encodeURIComponent(assistantId)}`,
};

/**
 * POST /reviews
 * Body: { taskId, rating, comment? }
 */
export async function createReview({ taskId, rating, comment }) {
  const body = {
    taskId: Number(taskId),
    rating: Number(rating),
  };
  if (typeof comment === 'string' && comment.trim()) {
    body.comment = comment.trim();
  }

  const response = await apiClient.post(REVIEW_ENDPOINTS.ROOT, body);
  return unwrapApiResponse(response);
}

/**
 * GET /reviews/assistant/:assistantId
 */
export async function listAssistantReviews(assistantId, params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const response = await apiClient.get(
    REVIEW_ENDPOINTS.BY_ASSISTANT(assistantId),
    { params: query }
  );
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}
