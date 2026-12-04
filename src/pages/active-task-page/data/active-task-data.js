/**
 * Isolated mock data and domain constants for the ActiveTaskPage interface.
 *
 * Follows CONTRIBUTING.md Section 9:
 * - Kept separate from React components so it can be replaced cleanly with a
 *   feature-local API module and TanStack React Query hook once backend
 *   contracts are finalized.
 * - Reconciles copy inconsistencies present in the reference Figma frame
 *   (consistent Document Drop-off errand details and distinct client/assistant names).
 */

export const ASSISTANT_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
  { id: 'active-tasks', label: 'Active Tasks', href: '#active-tasks' },
  { id: 'completion-expenses', label: 'Completion & Expenses', href: '#completion-expenses' },
  { id: 'earnings', label: 'Earnings', href: '#earnings' },
];

export const ASSISTANT_PROFILE = {
  name: 'Sara M.',
  initials: 'SM',
  role: 'Verified Assistant',
  rating: '4.9',
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Client confirmed drop-off window',
    description: 'Lina K. noted that the reception desk is open until 12:00 PM.',
    timeAgo: '6 min ago',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Task #TSK-1008 started',
    description: 'Elapsed timer is active. Remember to submit proof upon delivery.',
    timeAgo: '42 min ago',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'Expense policy reminder',
    description: 'Keep paper or digital receipts for any reimbursable errand costs.',
    timeAgo: '1 hr ago',
    unread: true,
  },
];

export const TASK_STATUS_OPTIONS = [
  {
    value: 'accepted',
    label: 'Accepted',
    badgeClass: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] border-[var(--color-border)]',
    description: 'Task accepted and preparing to begin.',
  },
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
  {
    value: 'at_dropoff',
    label: 'At drop-off',
    badgeClass: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)] border-[var(--color-accent)]/40',
    description: 'Arrived at the recipient location for handover.',
  },
  {
    value: 'completed',
    label: 'Completed',
    badgeClass: 'bg-[var(--color-primary)] text-white border-[var(--color-primary-border)]',
    description: 'Task delivered and proof submitted.',
  },
];

export const INITIAL_ACTIVE_TASK = {
  id: 'TSK-1008',
  code: '#TSK-1008',
  title: 'Priority Document Drop-off',
  category: 'Document drop-off',
  clientName: 'Lina K.',
  slotLabel: '45-Min Slot',
  status: 'in_progress',
  scheduledTime: 'Today, 10:30 AM',
  estimatedTime: '25 minutes',
  paymentAmount: 15.0,
  currency: '$',
  initialElapsedSeconds: 42 * 60 + 19, // 00:42:19 matching design reference
  pickupLocation: {
    label: 'Collection point',
    address: 'Al-Rawda Business Center, Suite 4B',
    note: 'Ask for the sealed envelope at the ground-floor reception desk.',
  },
  dropoffLocation: {
    label: 'Recipient location',
    address: 'Malki Legal & Notary Office, 2nd Floor',
    note: 'Hand directly to Mr. Tariq H. and collect a signature or photo confirmation.',
  },
  specialInstructions:
    'Keep the document envelope sealed and protected from moisture. Confirm handover directly with the named recipient before closing the task.',
  privacyNotice: {
    title: 'Respect customer privacy',
    description:
      'Only use task details to complete this request. Do not share personal information or document contents outside the task.',
  },
  steps: [
    {
      id: 'review-details',
      number: 1,
      title: 'Review task details',
      description: 'Confirm the instructions, addresses, and delivery schedule.',
      completed: true,
    },
    {
      id: 'start-mission',
      number: 2,
      title: 'Start mission & collect document',
      description: 'Pick up the sealed envelope from the collection point.',
      completed: true,
    },
    {
      id: 'complete-dropoff',
      number: 3,
      title: 'Complete drop-off',
      description: 'Deliver securely to the recipient using the provided instructions.',
      completed: false,
    },
    {
      id: 'submit-proof',
      number: 4,
      title: 'Submit proof and expenses',
      description: 'Provide completion evidence and any eligible expense details.',
      completed: false,
    },
  ],
  activityLog: [
    {
      id: 'log-1',
      status: 'in_progress',
      label: 'Status set to In progress',
      note: 'Collected sealed envelope from reception and en route to recipient.',
      timestamp: '10:42 AM',
    },
    {
      id: 'log-2',
      status: 'accepted',
      label: 'Task details reviewed',
      note: 'Confirmed pickup and drop-off instructions.',
      timestamp: '10:31 AM',
    },
  ],
};
