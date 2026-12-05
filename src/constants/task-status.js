export const TASK_STATUS_TRANSLATION_KEYS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  ON_THE_WAY: 'onTheWay',
  IN_PROGRESS: 'inProgress',
  PENDING_CLIENT_REVIEW: 'pendingClientReview',
  AWAITING_PAYMENT: 'awaitingPayment',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REJECTED: 'rejected',
};

export function getTaskStatusTranslationKey(status, fallback = 'pending') {
  const normalizedStatus = String(status || '').toUpperCase();
  return TASK_STATUS_TRANSLATION_KEYS[normalizedStatus] || fallback;
}

export function getAssistantTaskStatus(status) {
  switch (String(status || '').toUpperCase()) {
    case 'PENDING':
    case 'ACCEPTED':
      return 'accepted';
    case 'ON_THE_WAY':
      return 'en_route_pickup';
    case 'IN_PROGRESS':
      return 'in_progress';
    case 'PENDING_CLIENT_REVIEW':
    case 'AWAITING_PAYMENT':
    case 'COMPLETED':
      return 'completed';
    case 'CANCELLED':
    case 'REJECTED':
      return 'cancelled';
    default:
      return 'in_progress';
  }
}
