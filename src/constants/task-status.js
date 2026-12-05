export const TASK_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  ON_THE_WAY: 'ON_THE_WAY',
  IN_PROGRESS: 'IN_PROGRESS',
  PENDING_CLIENT_REVIEW: 'PENDING_CLIENT_REVIEW',
  AWAITING_PAYMENT: 'AWAITING_PAYMENT',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  REJECTED: 'REJECTED',
};

export const ALL_TASK_STATUSES = [
  TASK_STATUS.PENDING,
  TASK_STATUS.ACCEPTED,
  TASK_STATUS.ON_THE_WAY,
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.PENDING_CLIENT_REVIEW,
  TASK_STATUS.AWAITING_PAYMENT,
  TASK_STATUS.COMPLETED,
  TASK_STATUS.CANCELLED,
  TASK_STATUS.REJECTED,
];

export const TASK_STATUS_TRANSLATION_KEYS = {
  [TASK_STATUS.PENDING]: 'pending',
  [TASK_STATUS.ACCEPTED]: 'accepted',
  [TASK_STATUS.ON_THE_WAY]: 'onTheWay',
  [TASK_STATUS.IN_PROGRESS]: 'inProgress',
  [TASK_STATUS.PENDING_CLIENT_REVIEW]: 'pendingClientReview',
  [TASK_STATUS.AWAITING_PAYMENT]: 'awaitingPayment',
  [TASK_STATUS.COMPLETED]: 'completed',
  [TASK_STATUS.CANCELLED]: 'cancelled',
  [TASK_STATUS.REJECTED]: 'rejected',
};

export const TASK_STATUS_BADGE_CLASS = {
  [TASK_STATUS.PENDING]:
    'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
  [TASK_STATUS.ACCEPTED]:
    'bg-[var(--color-info-bg)] text-[var(--color-info)] border-[var(--color-info-border)]',
  [TASK_STATUS.ON_THE_WAY]:
    'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] border-[var(--color-border)]',
  [TASK_STATUS.IN_PROGRESS]:
    'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] border-[var(--color-border)]',
  [TASK_STATUS.PENDING_CLIENT_REVIEW]:
    'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
  [TASK_STATUS.AWAITING_PAYMENT]:
    'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
  [TASK_STATUS.COMPLETED]:
    'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
  [TASK_STATUS.CANCELLED]:
    'bg-[var(--color-error-bg)] text-[var(--color-error)] border-[var(--color-error-border)]',
  [TASK_STATUS.REJECTED]:
    'bg-[var(--color-error-bg)] text-[var(--color-error)] border-[var(--color-error-border)]',
};

export function normalizeTaskStatus(status, fallback = TASK_STATUS.PENDING) {
  const normalized = String(status || '').trim().toUpperCase();
  return TASK_STATUS_TRANSLATION_KEYS[normalized] ? normalized : fallback;
}

export function getTaskStatusTranslationKey(status, fallback = 'pending') {
  const normalized = String(status || '').trim().toUpperCase();
  return TASK_STATUS_TRANSLATION_KEYS[normalized] || fallback;
}
