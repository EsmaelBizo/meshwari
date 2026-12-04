/**
 * Isolated mock data for BookingTrackingPage.
 * Keeps sample data separate from JSX per CONTRIBUTING.md Section 9.
 * Replace with a TanStack React Query hook + src/lib/api-client.js once backend
 * booking-tracking endpoints are finalized.
 */

export const CUSTOMER_PROFILE = {
  initials: 'SM',
  displayName: 'Sara M.',
  fullName: 'Sara Mansour',
  role: 'Customer',
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Maya started your task',
    description: 'Shopping Assistance (MW-4821) is now in progress.',
    time: '3:16 PM · Today',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Booking confirmed',
    description: 'Maya Collins accepted your Shopping Assistance request.',
    time: '1:45 PM · Today',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'Purchase budget noted',
    description: 'Estimated $60.00 item budget saved for Local Market.',
    time: 'Nov 29, 2026',
    unread: true,
  },
];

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

export const INITIAL_BOOKING_DATA = {
  reference: 'MW-4821',
  serviceCategory: 'Shopping Assistance',
  title: 'Local Market Grocery Run',
  createdAt: 'Nov 29, 2026',
  currentStep: 2,
  totalSteps: 4,
  statusHeadline: 'Maya has started your task',
  statusSubtext: 'Your assistant marked the task as started.',
  statusTimestamp: '3:16 PM · Today',
  nextStepTitle: 'What happens next?',
  nextStepDescription:
    "Your assistant will complete the task and submit an update. You'll be able to review completion before payment.",
  schedule: {
    date: 'Dec 2, 2026',
    preferredTime: '10:00 AM',
    duration: '2 hours',
    durationNote: 'Planned duration',
  },
  location: {
    deliveryAddress: '24 Maple Street, Downtown',
    deliveryNote: 'Where your shopping will be delivered',
    storePreference: 'Local Market',
    storeNote: 'Preferred store',
  },
  shoppingList: [
    { id: 'item-1', name: 'Whole milk', quantity: 1 },
    { id: 'item-2', name: 'Fresh berries', quantity: 1 },
    { id: 'item-3', name: 'Rolled oats', quantity: 1 },
    { id: 'item-4', name: 'Wholegrain bread', quantity: 1 },
  ],
  notes: 'Please choose ripe berries and let me know if an item is unavailable.',
  pricing: {
    currency: '$',
    agreedServiceFee: 36.0,
    purchaseBudgetEstimate: 60.0,
    separationTitle: 'Keep the amounts separate',
    separationNote:
      'Your budget is for item purchases, not a charge or final purchase total. Actual costs may vary; the receipt will show the amount spent.',
  },
  assistant: {
    id: 'ast-maya-collins',
    initials: 'MC',
    name: 'Maya Collins',
    area: 'Downtown',
    specialties: ['Shopping', 'Pickup & drop-off'],
    badge: 'Selected assistant',
    rating: 4.9,
    completedTasks: 86,
    responseTime: 'Usually replies within 10 mins',
    memberSince: 'March 2025',
    verified: true,
    bio: 'Careful with details and keeps you updated at every step.',
    languages: ['English', 'Arabic'],
  },
  updates: [
    {
      id: 'upd-1',
      title: 'Task started',
      description: 'Your assistant marked the task as started.',
      timestamp: '3:16 PM · Today',
      tone: 'lime',
    },
  ],
};

/**
 * Local-only simulated progress updates triggered when the user clicks
 * "Check for updates" in the Latest Updates section. Clearly labeled as
 * frontend preview state until real backend polling/WebSockets are connected.
 */
export const SIMULATED_FOLLOW_UP_UPDATES = [
  {
    id: 'upd-2',
    title: 'Arrived at Local Market',
    description: 'Maya checked in at Local Market and started picking your items.',
    timestamp: '3:28 PM · Today',
    tone: 'teal',
  },
  {
    id: 'upd-3',
    title: 'Items collected & heading to checkout',
    description: 'All 4 grocery items were found fresh, including ripe berries.',
    timestamp: '3:44 PM · Today',
    tone: 'teal',
  },
];

export const SUPPORT_ISSUE_CATEGORIES = [
  { value: 'delay', label: 'Task running late or delayed' },
  { value: 'items', label: 'Question about shopping items or budget' },
  { value: 'assistant', label: 'Unable to reach my assistant' },
  { value: 'address', label: 'Need to clarify delivery address' },
  { value: 'other', label: 'Other issue with this booking' },
];
