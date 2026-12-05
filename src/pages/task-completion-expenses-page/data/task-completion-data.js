export const ASSISTANT_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'active-tasks', label: 'Active Tasks' },
  { id: 'completion-expenses', label: 'Completion & Expenses', active: true },
  { id: 'earnings', label: 'Earnings' },
];

export const PROOF_CONSTRAINTS = {
  acceptedTypes: ['image/png', 'image/jpeg', 'image/webp'],
  acceptedExtensions: '.png,.jpg,.jpeg,.webp',
  maxSizeBytes: 10 * 1024 * 1024, // 10 MB
};

export const RECEIPT_CONSTRAINTS = {
  acceptedTypes: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
  acceptedExtensions: '.png,.jpg,.jpeg,.webp,.pdf',
  maxSizeBytes: 10 * 1024 * 1024, // 10 MB
};

export const NOTES_MAX_LENGTH = 500;
