import { TASK_STATUS, TASK_STATUS_BADGE_CLASS } from '../../../constants/task-status';

export const ASSISTANT_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
  { id: 'active-tasks', label: 'Active Tasks', href: '#active-tasks' },
  { id: 'completion-expenses', label: 'Completion & Expenses', href: '#completion-expenses' },
  { id: 'earnings', label: 'Earnings', href: '#earnings' },
];

export const TASK_STATUS_OPTIONS = [
  {
    value: TASK_STATUS.ACCEPTED,
    translationKey: 'accepted',
    badgeClass: TASK_STATUS_BADGE_CLASS[TASK_STATUS.ACCEPTED],
  },
  {
    value: TASK_STATUS.ON_THE_WAY,
    translationKey: 'onTheWay',
    badgeClass: TASK_STATUS_BADGE_CLASS[TASK_STATUS.ON_THE_WAY],
  },
  {
    value: TASK_STATUS.IN_PROGRESS,
    translationKey: 'inProgress',
    badgeClass: TASK_STATUS_BADGE_CLASS[TASK_STATUS.IN_PROGRESS],
  },
  {
    value: TASK_STATUS.PENDING_CLIENT_REVIEW,
    translationKey: 'pendingClientReview',
    badgeClass: TASK_STATUS_BADGE_CLASS[TASK_STATUS.PENDING_CLIENT_REVIEW],
  },
];
