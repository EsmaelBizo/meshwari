import apiClient from './client';
import { extractList, unwrapApiResponse } from './response-utils';

export const CATEGORY_ENDPOINTS = {
  ACTIVE: '/categories',
  ALL: '/categories/all',
  DETAIL: (id) => `/categories/${encodeURIComponent(id)}`,
};

/**
 * GET /categories (public)
 */
export async function listActiveCategories() {
  const response = await apiClient.get(CATEGORY_ENDPOINTS.ACTIVE, {
    _skipAuth: true,
    _skipAuthRefresh: true,
  });
  return extractList(unwrapApiResponse(response));
}

/**
 * GET /categories/:id (public)
 */
export async function getCategoryById(id) {
  const response = await apiClient.get(CATEGORY_ENDPOINTS.DETAIL(id), {
    _skipAuth: true,
    _skipAuthRefresh: true,
  });
  return unwrapApiResponse(response);
}

/**
 * GET /categories/all (Admin)
 */
export async function listAllCategories() {
  const response = await apiClient.get(CATEGORY_ENDPOINTS.ALL);
  return extractList(unwrapApiResponse(response));
}

/**
 * POST /categories (Admin)
 * hourlyRate is integer cents (1200 = $12.00).
 */
export async function createCategory({ name, hourlyRate }) {
  const response = await apiClient.post(CATEGORY_ENDPOINTS.ACTIVE, {
    name: String(name || '').trim(),
    hourlyRate: Math.round(Number(hourlyRate)),
  });
  return unwrapApiResponse(response);
}

/**
 * PATCH /categories/:id (Admin)
 */
export async function updateCategory(id, payload) {
  const body = {};
  if (typeof payload?.name === 'string') body.name = payload.name.trim();
  if (payload?.hourlyRate !== undefined) {
    body.hourlyRate = Math.round(Number(payload.hourlyRate));
  }
  if (typeof payload?.isActive === 'boolean') body.isActive = payload.isActive;

  const response = await apiClient.patch(CATEGORY_ENDPOINTS.DETAIL(id), body);
  return unwrapApiResponse(response);
}

/**
 * DELETE /categories/:id (Admin)
 */
export async function deleteCategory(id) {
  const response = await apiClient.delete(CATEGORY_ENDPOINTS.DETAIL(id));
  return unwrapApiResponse(response);
}
