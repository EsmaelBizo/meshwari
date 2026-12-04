import apiClient from './client';
import { normalizePaginatedResponse, unwrapApiResponse } from './response-utils';

export const USER_ENDPOINTS = {
  ME: '/users/me',
  MY_PASSWORD: '/users/me/password',
  LIST: '/users',
  DETAIL: (id) => `/users/${encodeURIComponent(id)}`,
};

/**
 * GET /users/me
 */
export async function getMyProfile() {
  const response = await apiClient.get(USER_ENDPOINTS.ME);
  return unwrapApiResponse(response);
}

/**
 * PATCH /users/me
 * Body: { firstName?, lastName?, preferredLanguage? }
 */
export async function updateMyProfile(payload) {
  const body = {};
  if (typeof payload?.firstName === 'string') {
    body.firstName = payload.firstName.trim();
  }
  if (typeof payload?.lastName === 'string') {
    body.lastName = payload.lastName.trim();
  }
  if (typeof payload?.preferredLanguage === 'string') {
    body.preferredLanguage = payload.preferredLanguage;
  }

  const response = await apiClient.patch(USER_ENDPOINTS.ME, body);
  return unwrapApiResponse(response);
}

/**
 * PATCH /users/me/password
 * Body: { oldPassword, newPassword }
 */
export async function changeMyPassword({ oldPassword, newPassword }) {
  const response = await apiClient.patch(USER_ENDPOINTS.MY_PASSWORD, {
    oldPassword,
    newPassword,
  });
  return unwrapApiResponse(response);
}

/**
 * GET /users (Admin)
 * Query: page, limit, role, status, search
 */
export async function listUsers(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.role) query.role = params.role;
  if (params.status) query.status = params.status;
  if (params.search) query.search = params.search;

  const response = await apiClient.get(USER_ENDPOINTS.LIST, { params: query });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /users/:id (Admin)
 */
export async function getUserById(id) {
  const response = await apiClient.get(USER_ENDPOINTS.DETAIL(id));
  return unwrapApiResponse(response);
}
