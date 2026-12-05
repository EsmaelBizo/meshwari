export const TASK_PROGRESS_STEPS = [
  {
    id: 1,
    key: 'confirmed',
    label: 'Booking confirmed',
    description: 'Assistant accepted and you confirmed',
  },
  {
    id: 2,
    key: 'in_progress',
    label: 'Task in progress',
    description: 'Assistant has started',
  },
  {
    id: 3,
    key: 'completed',
    label: 'Task completed',
    description: 'Waiting for completion update',
  },
  {
    id: 4,
    key: 'payment_review',
    label: 'Payment & review',
    description: 'After task completion',
  },
];

export const SUPPORT_ISSUE_CATEGORIES = [
  { value: 'delay', label: 'Task running late or delayed' },
  { value: 'items', label: 'Question about shopping items or budget' },
  { value: 'assistant', label: 'Unable to reach my assistant' },
  { value: 'address', label: 'Need to clarify delivery address' },
  { value: 'other', label: 'Other issue with this booking' },
];
