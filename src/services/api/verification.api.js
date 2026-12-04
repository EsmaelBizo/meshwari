import apiClient from './client';
import {
  fetchProtectedImageBlobUrl,
  normalizePaginatedResponse,
  unwrapApiResponse,
} from './response-utils';

export const VERIFICATION_ENDPOINTS = {
  ROOT: '/verification',
  ME: '/verification/me',
  FILE: (id, kind) =>
    `/verification/${encodeURIComponent(id)}/file?kind=${encodeURIComponent(kind)}`,
  APPROVE: (id) => `/verification/${encodeURIComponent(id)}/approve`,
  REJECT: (id) => `/verification/${encodeURIComponent(id)}/reject`,
  FORCE_VERIFY_ASSISTANT: (assistantId) =>
    `/assistants/${encodeURIComponent(assistantId)}/verify`,
};

/**
 * POST /verification (multipart/form-data: front, back, selfie)
 */
export async function submitVerification({ front, back, selfie }) {
  const formData = new FormData();
  if (front) formData.append('front', front);
  if (back) formData.append('back', back);
  if (selfie) formData.append('selfie', selfie);

  const response = await apiClient.post(VERIFICATION_ENDPOINTS.ROOT, formData);
  return unwrapApiResponse(response);
}

/**
 * GET /verification/me
 */
export async function getMyVerificationStatus() {
  const response = await apiClient.get(VERIFICATION_ENDPOINTS.ME);
  return unwrapApiResponse(response);
}

/**
 * GET /verification (Admin)
 */
export async function listVerificationRequests(params = {}) {
  const query = {};
  if (params.status) query.status = params.status;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const response = await apiClient.get(VERIFICATION_ENDPOINTS.ROOT, {
    params: query,
  });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /verification/:id/file?kind=front|back|selfie
 */
export async function fetchVerificationImageUrl(id, kind) {
  return fetchProtectedImageBlobUrl(VERIFICATION_ENDPOINTS.FILE(id, kind));
}

/**
 * PATCH /verification/:id/approve (Admin)
 */
export async function approveVerification(id) {
  const response = await apiClient.patch(VERIFICATION_ENDPOINTS.APPROVE(id));
  return unwrapApiResponse(response);
}

/**
 * PATCH /verification/:id/reject (Admin)
 */
export async function rejectVerification(id, reason) {
  const response = await apiClient.patch(VERIFICATION_ENDPOINTS.REJECT(id), {
    reason: String(reason || '').trim(),
  });
  return unwrapApiResponse(response);
}

/**
 * PATCH /assistants/:id/verify (Admin shortcut)
 */
export async function forceVerifyAssistant(assistantId) {
  const response = await apiClient.patch(
    VERIFICATION_ENDPOINTS.FORCE_VERIFY_ASSISTANT(assistantId)
  );
  return unwrapApiResponse(response);
}
