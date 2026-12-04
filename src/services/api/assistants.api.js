import apiClient from './client';
import {
  extractList,
  normalizePaginatedResponse,
  unwrapApiResponse,
} from './response-utils';

export const ASSISTANT_ENDPOINTS = {
  ME: '/assistants/me',
  ME_SERVICES: '/assistants/me/services',
  ME_AVAILABILITY_SLOTS: '/assistants/me/availability-slots',
  ME_AVAILABILITY: '/assistants/me/availability',
  LIST: '/assistants',
  DETAIL: (id) => `/assistants/${encodeURIComponent(id)}`,
};

/**
 * PATCH /assistants/me
 * Body: { bio?, dateOfBirth?, city?, experienceLevel?, extraServices?, workArea? }
 */
export async function updateMyAssistantProfile(payload) {
  const response = await apiClient.patch(ASSISTANT_ENDPOINTS.ME, payload);
  return unwrapApiResponse(response);
}

/**
 * PUT /assistants/me/services
 * Body: { categoryIds: number[] }
 */
export async function setMyAssistantServices(categoryIds) {
  const response = await apiClient.put(ASSISTANT_ENDPOINTS.ME_SERVICES, {
    categoryIds: Array.isArray(categoryIds) ? categoryIds.map(Number) : [],
  });
  return unwrapApiResponse(response);
}

/**
 * GET /assistants/me/services
 */
export async function getMyAssistantServices() {
  const response = await apiClient.get(ASSISTANT_ENDPOINTS.ME_SERVICES);
  return extractList(unwrapApiResponse(response));
}

/**
 * PUT /assistants/me/availability-slots
 * Body: { slots: Array<{ dayOfWeek, startMinute, endMinute }> }
 */
export async function setMyAvailabilitySlots(slots) {
  const response = await apiClient.put(
    ASSISTANT_ENDPOINTS.ME_AVAILABILITY_SLOTS,
    { slots }
  );
  return unwrapApiResponse(response);
}

/**
 * GET /assistants/me/availability-slots
 */
export async function getMyAvailabilitySlots() {
  const response = await apiClient.get(ASSISTANT_ENDPOINTS.ME_AVAILABILITY_SLOTS);
  return extractList(unwrapApiResponse(response));
}

/**
 * PATCH /assistants/me/availability
 * Body: { isAvailable: boolean }
 */
export async function setMyAvailabilityStatus(isAvailable) {
  const response = await apiClient.patch(ASSISTANT_ENDPOINTS.ME_AVAILABILITY, {
    isAvailable: Boolean(isAvailable),
  });
  return unwrapApiResponse(response);
}

/**
 * GET /assistants
 * Query: page, limit, search, minRating, availableOnly, sort (rating | tasks | newest), categoryId
 */
export async function browseAssistants(params = {}) {
  const query = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.search) query.search = params.search;
  if (params.minRating !== undefined && params.minRating !== null) {
    query.minRating = params.minRating;
  }
  if (params.availableOnly !== undefined) {
    query.availableOnly = params.availableOnly;
  }
  if (params.sort) query.sort = params.sort;
  if (params.categoryId) query.categoryId = params.categoryId;

  const response = await apiClient.get(ASSISTANT_ENDPOINTS.LIST, {
    params: query,
  });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /assistants/:id
 */
export async function getAssistantProfile(id) {
  const response = await apiClient.get(ASSISTANT_ENDPOINTS.DETAIL(id));
  return unwrapApiResponse(response);
}
