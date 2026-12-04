import apiClient from './client';
import {
  extractList,
  normalizePaginatedResponse,
  unwrapApiResponse,
} from './response-utils';

export const TASK_ENDPOINTS = {
  ROOT: '/tasks',
  DETAIL: (id) => `/tasks/${encodeURIComponent(id)}`,
  ACCEPT: (id) => `/tasks/${encodeURIComponent(id)}/accept`,
  ON_THE_WAY: (id) => `/tasks/${encodeURIComponent(id)}/on-the-way`,
  START: (id) => `/tasks/${encodeURIComponent(id)}/start`,
  STEPS: (id) => `/tasks/${encodeURIComponent(id)}/steps`,
  STEP_DETAIL: (id, stepId) =>
    `/tasks/${encodeURIComponent(id)}/steps/${encodeURIComponent(stepId)}`,
  EXPENSES: (id) => `/tasks/${encodeURIComponent(id)}/expenses`,
  EXPENSE_APPROVE: (id, expenseId) =>
    `/tasks/${encodeURIComponent(id)}/expenses/${encodeURIComponent(expenseId)}/approve`,
  EXPENSE_REJECT: (id, expenseId) =>
    `/tasks/${encodeURIComponent(id)}/expenses/${encodeURIComponent(expenseId)}/reject`,
  PROOFS: (id) => `/tasks/${encodeURIComponent(id)}/proofs`,
  COMPLETE: (id) => `/tasks/${encodeURIComponent(id)}/complete`,
  APPROVE_COMPLETION: (id) => `/tasks/${encodeURIComponent(id)}/approve-completion`,
  REJECT: (taskId) => `/tasks/${encodeURIComponent(taskId)}/reject`,
  CANCEL: (taskId) => `/tasks/${encodeURIComponent(taskId)}/cancel`,
};

/**
 * POST /tasks (Client)
 * estimatedBudget is integer cents.
 */
export async function createTask(payload) {
  const response = await apiClient.post(TASK_ENDPOINTS.ROOT, payload);
  return unwrapApiResponse(response);
}

/**
 * GET /tasks
 * Query: status, page, limit
 */
export async function listTasks(params = {}) {
  const query = {};
  if (params.status) query.status = params.status;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const response = await apiClient.get(TASK_ENDPOINTS.ROOT, { params: query });
  return normalizePaginatedResponse(unwrapApiResponse(response), {
    page: params.page,
    limit: params.limit,
  });
}

/**
 * GET /tasks/:id
 */
export async function getTaskById(id) {
  const response = await apiClient.get(TASK_ENDPOINTS.DETAIL(id));
  return unwrapApiResponse(response);
}

/**
 * PATCH /tasks/:id/accept (Assistant)
 */
export async function acceptTask(id) {
  const response = await apiClient.patch(TASK_ENDPOINTS.ACCEPT(id));
  return unwrapApiResponse(response);
}

/**
 * PATCH /tasks/:id/on-the-way (Assistant)
 */
export async function markTaskOnTheWay(id) {
  const response = await apiClient.patch(TASK_ENDPOINTS.ON_THE_WAY(id));
  return unwrapApiResponse(response);
}

/**
 * PATCH /tasks/:id/start (Assistant)
 */
export async function startTask(id) {
  const response = await apiClient.patch(TASK_ENDPOINTS.START(id));
  return unwrapApiResponse(response);
}

/**
 * POST /tasks/:id/steps (Assistant)
 */
export async function addTaskStep(id, { title, order }) {
  const response = await apiClient.post(TASK_ENDPOINTS.STEPS(id), {
    title: String(title || '').trim(),
    order: Number(order),
  });
  return unwrapApiResponse(response);
}

/**
 * GET /tasks/:id/steps
 */
export async function listTaskSteps(id) {
  const response = await apiClient.get(TASK_ENDPOINTS.STEPS(id));
  return extractList(unwrapApiResponse(response));
}

/**
 * PATCH /tasks/:id/steps/:stepId (Assistant)
 */
export async function updateTaskStep(id, stepId, { isDone }) {
  const response = await apiClient.patch(TASK_ENDPOINTS.STEP_DETAIL(id, stepId), {
    isDone: Boolean(isDone),
  });
  return unwrapApiResponse(response);
}

/**
 * POST /tasks/:id/expenses (Assistant)
 * amount is integer cents.
 */
export async function addTaskExpense(id, { description, amount, receiptUrl }) {
  const body = {
    description: String(description || '').trim(),
    amount: Math.round(Number(amount)),
  };
  if (receiptUrl) body.receiptUrl = receiptUrl;

  const response = await apiClient.post(TASK_ENDPOINTS.EXPENSES(id), body);
  return unwrapApiResponse(response);
}

/**
 * GET /tasks/:id/expenses
 */
export async function listTaskExpenses(id) {
  const response = await apiClient.get(TASK_ENDPOINTS.EXPENSES(id));
  return extractList(unwrapApiResponse(response));
}

/**
 * PATCH /tasks/:id/expenses/:expenseId/approve (Client)
 */
export async function approveTaskExpense(id, expenseId) {
  const response = await apiClient.patch(
    TASK_ENDPOINTS.EXPENSE_APPROVE(id, expenseId)
  );
  return unwrapApiResponse(response);
}

/**
 * PATCH /tasks/:id/expenses/:expenseId/reject (Client)
 */
export async function rejectTaskExpense(id, expenseId) {
  const response = await apiClient.patch(
    TASK_ENDPOINTS.EXPENSE_REJECT(id, expenseId)
  );
  return unwrapApiResponse(response);
}

/**
 * POST /tasks/:id/proofs (Assistant, multipart/form-data: files)
 */
export async function uploadTaskProofs(id, files) {
  const formData = new FormData();
  const fileArray = Array.isArray(files) ? files : Array.from(files || []);
  fileArray.forEach((file) => {
    formData.append('files', file);
  });

  const response = await apiClient.post(TASK_ENDPOINTS.PROOFS(id), formData);
  return unwrapApiResponse(response);
}

/**
 * PATCH /tasks/:id/complete (Assistant)
 */
export async function completeTask(id, { report }) {
  const response = await apiClient.patch(TASK_ENDPOINTS.COMPLETE(id), {
    report: String(report || '').trim(),
  });
  return unwrapApiResponse(response);
}

/**
 * PATCH /tasks/:id/approve-completion (Client)
 */
export async function approveTaskCompletion(id) {
  const response = await apiClient.patch(TASK_ENDPOINTS.APPROVE_COMPLETION(id));
  return unwrapApiResponse(response);
}

/**
 * PATCH /tasks/:taskId/reject (Assistant)
 */
export async function rejectTask(taskId, reason) {
  const response = await apiClient.patch(TASK_ENDPOINTS.REJECT(taskId), {
    reason: String(reason || '').trim(),
  });
  return unwrapApiResponse(response);
}

/**
 * PATCH /tasks/:taskId/cancel (Client or Assistant)
 */
export async function cancelTask(taskId, reason) {
  const response = await apiClient.patch(TASK_ENDPOINTS.CANCEL(taskId), {
    reason: String(reason || '').trim(),
  });
  return unwrapApiResponse(response);
}
