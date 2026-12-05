export const ASSISTANT_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
  { id: 'active-tasks', label: 'Active Tasks', href: '#active-tasks' },
  { id: 'completion-expenses', label: 'Completion & Expenses', href: '#completion-expenses' },
  { id: 'earnings', label: 'Earnings', href: '#earnings' },
];

export const TASK_STATUS_OPTIONS = [
  {
    value: 'en_route_pickup',
    label: 'En route to pickup',
    badgeClass: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] border-[var(--color-border)]',
    description: 'Heading to the pickup location to collect the item.',
  },
  {
    value: 'in_progress',
    label: 'In progress',
    badgeClass: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] border-[var(--color-border)]',
    description: 'Actively carrying out the assigned mission.',
  },
];
