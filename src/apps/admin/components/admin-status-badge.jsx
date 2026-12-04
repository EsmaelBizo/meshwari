import { useTranslation } from 'react-i18next';

const STATUS_STYLE_MAP = {
  inProgress: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: 'bg-[var(--color-success)]',
  },
  completed: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: 'bg-[var(--color-success)]',
  },
  delivered: {
    pill: 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-[var(--color-border)]',
    dot: 'bg-[var(--color-text-muted)]',
  },
  active: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: 'bg-[var(--color-success)]',
  },
  verified: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: 'bg-[var(--color-success)]',
  },
  settled: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: 'bg-[var(--color-success)]',
  },
  feeCollection: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: '',
  },
  matching: {
    pill: 'bg-[var(--color-info-bg)] text-[var(--color-info)] border-[var(--color-info-border)]',
    dot: 'bg-[var(--color-info)]',
  },
  awaitingDropoff: {
    pill: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
    dot: 'bg-[var(--color-warning)]',
  },
  awaitingConfirmation: {
    pill: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
    dot: 'bg-[var(--color-warning)]',
  },
  awaitingAssignment: {
    pill: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
    dot: 'bg-[var(--color-warning)]',
  },
  pending: {
    pill: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
    dot: 'bg-[var(--color-warning)]',
  },
  scheduled: {
    pill: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25',
    dot: 'bg-purple-500',
  },
  settlement: {
    pill: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25',
    dot: '',
  },
  suspended: {
    pill: 'bg-[var(--color-error-bg)] text-[var(--color-error)] border-[var(--color-error-border)]',
    dot: 'bg-[var(--color-error)]',
  },
  cancelled: {
    pill: 'bg-[var(--color-error-bg)] text-[var(--color-error)] border-[var(--color-error-border)]',
    dot: 'bg-[var(--color-error)]',
  },
  rejected: {
    pill: 'bg-[var(--color-error-bg)] text-[var(--color-error)] border-[var(--color-error-border)]',
    dot: 'bg-[var(--color-error)]',
  },
  refund: {
    pill: 'bg-[var(--color-error-bg)] text-[var(--color-error)] border-[var(--color-error-border)]',
    dot: '',
  },
  paid: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: 'bg-[var(--color-success)]',
  },
  EARNING: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: '',
  },
  COMMISSION: {
    pill: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25',
    dot: '',
  },
  OPEN: {
    pill: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
    dot: 'bg-[var(--color-warning)]',
  },
  ANSWERED: {
    pill: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
    dot: 'bg-[var(--color-success)]',
  },
  CLOSED: {
    pill: 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-[var(--color-border)]',
    dot: 'bg-[var(--color-text-muted)]',
  },
};

const STATUS_ALIAS_MAP = {
  PENDING: 'pending',
  APPROVED: 'verified',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  PAID: 'paid',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  BANNED: 'suspended',
  BLOCKED: 'suspended',
  ACCEPTED: 'inProgress',
  ON_THE_WAY: 'inProgress',
  IN_PROGRESS: 'inProgress',
  PENDING_CLIENT_REVIEW: 'awaitingConfirmation',
  AWAITING_PAYMENT: 'awaitingConfirmation',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export function AdminStatusBadge({ statusKey, customLabel, showDot = true }) {
  const { t } = useTranslation('admin');
  const normalizedKey = STATUS_ALIAS_MAP[String(statusKey || '').toUpperCase()] || statusKey;
  const style = STATUS_STYLE_MAP[normalizedKey] || STATUS_STYLE_MAP.delivered;
  const label = customLabel || t(`statuses.${normalizedKey}`, { defaultValue: normalizedKey });

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${style.pill}`}
    >
      {showDot && style.dot && (
        <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />
      )}
      <span>{label}</span>
    </span>
  );
}

export default AdminStatusBadge;
