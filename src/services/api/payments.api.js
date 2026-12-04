import apiClient from './client';
import {
  fetchProtectedImageBlobUrl,
  normalizePaginatedResponse,
  unwrapApiResponse,
} from './response-utils';

export const PAYMENT_ENDPOINTS = {
  ROOT: '/payments',
  SUBMIT_FOR_TASK: (taskId) => `/payments/tasks/${encodeURIComponent(taskId)}`,
  PROOF: (id) => `/payments/${encodeURIComponent(id)}/proof`,
  APPROVE: (id) => `/payments/${encodeURIComponent(id)}/approve`,
  REJECT: (id) => `/payments/${encodeURIComponent(id)}/reject`,
};

/**
 * POST /payments/tasks/:taskId (multipart/form-data: proof, transferReference)
 */
export async function submitTaskPaymentProof(taskId, { proof, transferReference }) {
  const formData = new FormData();
  if (proof) formData.append('proof', proof);
  if (transferReference && String(transferReference).trim()) {
    formData.append('transferReference', String(transferReference).trim());
  }

  const response = await apiClient.post(
    PAYMENT_ENDPOINTS.SUBMIT_FOR_TASK(taskId),
    formData
  );
  return unwrapApiResponse(response);
}

/**
 * GET /payments (Admin)
 * Query: status, page, limit
 */
export async function listPayments(params = {}) {
  const query = {};
  if (params.status) query.status = params.status;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const response = await apiClient.get(PAYMENT_ENDPOINTS.ROOT, { params: query });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /payments/:id/proof (Admin)
 */
export async function fetchPaymentProofUrl(paymentId) {
  return fetchProtectedImageBlobUrl(PAYMENT_ENDPOINTS.PROOF(paymentId));
}

/**
 * PATCH /payments/:id/approve (Admin)
 */
export async function approvePayment(id) {
  const response = await apiClient.patch(PAYMENT_ENDPOINTS.APPROVE(id));
  return unwrapApiResponse(response);
}

/**
 * PATCH /payments/:id/reject (Admin)
 */
export async function rejectPayment(id, reason) {
  const response = await apiClient.patch(PAYMENT_ENDPOINTS.REJECT(id), {
    reason: String(reason || '').trim(),
  });
  return unwrapApiResponse(response);
}
