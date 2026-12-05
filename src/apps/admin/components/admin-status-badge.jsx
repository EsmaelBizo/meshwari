import { useTranslation } from 'react-i18next';
import {
  TASK_STATUS,
  TASK_STATUS_BADGE_CLASS,
  TASK_STATUS_TRANSLATION_KEYS,
} from '../../../constants/task-status';

const STATUS_STYLE_MAP = {
  [TASK_STATUS.PENDING]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.PENDING],
    dot: 'bg-[var(--color-warning)]',
  },
  [TASK_STATUS.ACCEPTED]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.ACCEPTED],
    dot: 'bg-[var(--color-info)]',
  },
  [TASK_STATUS.ON_THE_WAY]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.ON_THE_WAY],
    dot: 'bg-[var(--color-primary)]',
  },
  [TASK_STATUS.IN_PROGRESS]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.IN_PROGRESS],
    dot: 'bg-[var(--color-primary)]',
  },
  [TASK_STATUS.PENDING_CLIENT_REVIEW]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.PENDING_CLIENT_REVIEW],
    dot: 'bg-[var(--color-warning)]',
  },
  [TASK_STATUS.AWAITING_PAYMENT]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.AWAITING_PAYMENT],
    dot: 'bg-[var(--color-warning)]',
  },
  [TASK_STATUS.COMPLETED]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.COMPLETED],
    dot: 'bg-[var(--color-success)]',
  },
  [TASK_STATUS.CANCELLED]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.CANCELLED],
    dot: 'bg-[var(--color-error)]',
  },
  [TASK_STATUS.REJECTED]: {
    pill: TASK_STATUS_BADGE_CLASS[TASK_STATUS.REJECTED],
    dot: 'bg-[var(--color-error)]',
  },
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
  pending: {
    pill: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
    dot: 'bg-[var(--color-warning)]',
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

const NON_TASK_ALIAS_MAP = {
  APPROVED: 'verified',
  VERIFIED: 'verified',
  PAID: 'paid',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  BANNED: 'suspended',
  BLOCKED: 'suspended',
};

export function AdminStatusBadge({ statusKey, customLabel, showDot = true }) {
  const { t } = useTranslation(['admin', 'common']);
  const upperKey = String(statusKey || '').trim().toUpperCase();
  const isCanonicalTaskStatus = Boolean(TASK_STATUS_TRANSLATION_KEYS[upperKey]);

  const resolvedKey = isCanonicalTaskStatus
    ? upperKey
    : NON_TASK_ALIAS_MAP[upperKey] || statusKey;

  const style = STATUS_STYLE_MAP[resolvedKey] || STATUS_STYLE_MAP.delivered;
  const label =
    customLabel ||
    (isCanonicalTaskStatus
      ? t(`common:status.${TASK_STATUS_TRANSLATION_KEYS[upperKey]}`)
      : t(`admin:statuses.${resolvedKey}`, { defaultValue: resolvedKey }));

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
