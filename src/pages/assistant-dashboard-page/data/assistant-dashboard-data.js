/**
 * Local mock data for the Meshwari Assistant Dashboard.
 * Isolated from backend APIs per standalone frontend delivery rules.
 */

export const ASSISTANT_PROFILE = {
  firstName: 'Sara',
  displayName: 'Sara M.',
  initials: 'SM',
  role: 'Verified Errand Assistant',
  rating: 4.9,
  serviceArea: 'Downtown & Midtown',
};

export const DASHBOARD_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'active-tasks', label: 'Active Tasks' },
  { id: 'completion-expenses', label: 'Completion & Expenses' },
  { id: 'earnings', label: 'Earnings' },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'New high-match offer nearby',
    description: 'Weekly grocery shopping (2.4 mi away) matches your schedule.',
    time: '4m ago',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Payout scheduled',
    description: '$135.00 from 5 verified errands is queued for Friday payout.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'Customer left a 5-star review',
    description: '"Sara was super communicative and delivered everything fresh."',
    time: '3h ago',
    unread: true,
  },
];

export const INITIAL_OFFERS = [
  {
    id: 'offer-1',
    title: 'Weekly grocery shopping',
    category: 'Best match',
    categoryTone: 'teal',
    iconType: 'shopping',
    schedule: 'Today, 2:30 PM',
    duration: 'Approx. 60 min',
    distance: '2.4 mi away',
    flexibility: 'Flexible duration',
    payout: 28.0,
    estimatedTip: 6.0,
    customerName: 'Nadia K.',
    pickupLocation: 'FreshMarket Organic, 412 Cedar Ave',
    dropoffLocation: 'Oakridge Apartments, Unit 5B',
    itemsSummary: '14 grocery items (produce, dairy, pantry staples)',
    notes: 'Please check expiration dates on dairy. Leave bags with front desk if no answer.',
  },
  {
    id: 'offer-2',
    title: 'Parcel pickup & delivery',
    category: 'Pick up & drop-off',
    categoryTone: 'neutral',
    iconType: 'package',
    schedule: 'Tomorrow, 10:00 AM',
    duration: 'Approx. 35 min',
    distance: '1.8 mi away',
    flexibility: 'Fixed window',
    payout: 22.0,
    estimatedTip: 4.0,
    customerName: 'Tariq H.',
    pickupLocation: 'City Post Hub, 88 Market St',
    dropoffLocation: 'Harborview Lofts, 19 Marina Blvd',
    itemsSummary: '2 medium boxed parcels (under 15 lbs total)',
    notes: 'Pickup code will be shared in task chat upon acceptance.',
  },
  {
    id: 'offer-3',
    title: 'Pharmacy prescription run',
    category: 'Quick errand',
    categoryTone: 'neutral',
    iconType: 'pharmacy',
    schedule: 'Tomorrow, 1:15 PM',
    duration: 'Approx. 25 min',
    distance: '1.1 mi away',
    flexibility: 'Priority window',
    payout: 19.0,
    estimatedTip: 5.0,
    customerName: 'Layla S.',
    pickupLocation: 'GreenLeaf Pharmacy, 205 Pine St',
    dropoffLocation: 'Elmwood Residences, 74 Elm St',
    itemsSummary: '1 sealed prescription bag (pre-paid)',
    notes: 'Hand-off directly at the door; customer will buzz you in.',
  },
];

export const INITIAL_METRICS = {
  activeTasksCount: 1,
  totalEarnings: 4340.0,
  pendingPayout: 135.0,
  completedCount: 42,
};
