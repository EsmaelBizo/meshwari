/**
 * Isolated mock data for the TaskCompletionExpenses interface.
 * Replace with agreed backend API responses via React Query hooks during integration.
 */

export const ASSISTANT_PROFILE = {
  initials: 'SM',
  shortName: 'Sara M.',
  fullName: 'Sara Mansour',
  role: 'Verified Assistant',
  rating: '4.9',
};

export const ASSISTANT_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'active-tasks', label: 'Active Tasks' },
  { id: 'completion-expenses', label: 'Completion & Expenses', active: true },
  { id: 'earnings', label: 'Earnings' },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Client note on #MSW-204',
    message: 'Please leave the grocery bag with the building concierge if no one answers.',
    time: '12m ago',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Receipt reminder',
    message: 'Attach clear photos of all pharmacy and grocery receipts before submitting.',
    time: '34m ago',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'Payout schedule updated',
    message: 'Approved reimbursements are included in your next Friday settlement.',
    time: '2h ago',
    unread: true,
  },
];

export const INITIAL_TASK_SUMMARY = {
  taskCode: '#MSW-204',
  title: 'Grocery & Pharmacy Errand',
  clientName: 'Nadia K.',
  dropOffWindow: 'Today, 4:00 PM – 5:00 PM',
  status: 'in_progress', // 'in_progress' | 'pending_client_review'
};

export const INITIAL_CHECKLIST_STEPS = [
  {
    id: 'step-1',
    label: 'Picked up grocery items from Fresh Market',
    completed: true,
  },
  {
    id: 'step-2',
    label: 'Collected prescription items from Care Pharmacy',
    completed: true,
  },
  {
    id: 'step-3',
    label: 'Delivered items to client drop-off point',
    completed: false,
  },
];

export const INITIAL_EXPENSES = [
  {
    id: 'exp-1',
    description: 'Fresh Market Groceries',
    amount: 24.0,
    receiptName: 'market_receipt.jpg',
    receiptSize: 248320,
    receiptPreviewUrl: null,
  },
  {
    id: 'exp-2',
    description: 'Care Pharmacy Items',
    amount: 14.5,
    receiptName: 'pharmacy_receipt.jpg',
    receiptSize: 194560,
    receiptPreviewUrl: null,
  },
];

export const QUICK_COMPLETION_NOTES = [
  'Handed directly to client at drop-off',
  'Left securely with building concierge',
  'All chilled items kept in insulated bag',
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

/**
 * Lightweight inline SVG data URI used only when a reviewer clicks
 * "Use sample proof photo" to preview the uploaded state without selecting a local file.
 */
export const SAMPLE_PROOF_DATA_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" rx="20" fill="#EEF7F4"/>
      <rect x="32" y="32" width="576" height="336" rx="16" fill="#FFFFFF" stroke="#D5DBDA" stroke-width="2"/>
      <circle cx="320" cy="160" r="46" fill="#E6F0F0"/>
      <path d="M298 162l14 14 30-32" fill="none" stroke="#006D67" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="320" y="242" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#182E2C">Sample Delivery Proof</text>
      <text x="320" y="274" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" fill="#637371">Task #MSW-204 · Drop-off photo preview (demo)</text>
      <rect x="236" y="302" width="168" height="30" rx="15" fill="#A4C639" fill-opacity="0.25"/>
      <text x="320" y="322" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#004E4A">Verified Preview</text>
    </svg>`
  );
