/**
 * Local mock data for CustomerDashboardPage.
 * Isolated from JSX per CONTRIBUTING.md Section 9 so it can be replaced
 * with agreed backend API responses and React Query hooks during integration.
 */

export const CUSTOMER_NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#customer-home' },
  { id: 'services', label: 'Services', href: '#errand-planner' },
  { id: 'bookings', label: 'My Bookings', href: '#my-bookings' },
  { id: 'support', label: 'Support', href: '#customer-footer' },
];

export const ERRAND_PRESETS = [
  {
    id: 'market-pharmacy',
    label: 'Market & Pharmacy Run',
    prompt: 'Pick up prescription from Al-Shifa Pharmacy and fresh produce from the local market',
    recommendedHours: 2,
    category: 'Shopping & Pharmacy',
    assistantId: 'asst-kareem',
  },
  {
    id: 'urgent-pickup',
    label: 'Urgent Pickup & Drop-off',
    prompt: 'Collect signed documents from downtown office and deliver to home address',
    recommendedHours: 1,
    category: 'Pickup & Drop-off',
    assistantId: 'asst-lina',
  },
  {
    id: 'grocery-shopping',
    label: 'Grocery List Shopping',
    prompt: 'Weekly supermarket grocery list with photo receipt verification and doorstep drop-off',
    recommendedHours: 3,
    category: 'Grocery Shopping',
    assistantId: 'asst-tariq',
  },
];

export const DURATION_OPTIONS = [
  {
    hours: 1,
    label: '1 hr',
    windowTitle: '1 Hour',
    maxStops: 'Up to 2 stops',
    summaryNote: 'Ideal for single urgent pickups or quick pharmacy stops.',
  },
  {
    hours: 2,
    label: '2 hrs',
    windowTitle: '2 Hours',
    maxStops: 'Up to 3 stops',
    summaryNote: 'Best for combined market, pharmacy, and neighborhood errands.',
  },
  {
    hours: 3,
    label: '3 hrs',
    windowTitle: '3 Hours',
    maxStops: 'Up to 4 stops',
    summaryNote: 'Great for full grocery lists and multi-stop household runs.',
  },
  {
    hours: 4,
    label: '4 hrs',
    windowTitle: '4 Hours',
    maxStops: 'Up to 5 stops',
    summaryNote: 'Extended half-day window for complex multi-stop errands.',
  },
];

export const CUSTOMER_FOOTER_COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Services', href: '#errand-planner' },
      { label: 'How It Works', href: '#errand-planner' },
      { label: 'Trust & Safety', href: '#verified-assistant' },
      { label: 'Become an Assistant', href: '#customer-footer' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Shopping Assistance', href: '#customer-home' },
      { label: 'Pickup & Drop-off', href: '#customer-home' },
      { label: 'Request an Assistant', href: '#errand-planner' },
    ],
  },
  {
    title: 'Join Meshwari',
    links: [
      { label: 'Customer Log In', href: '#customer-home' },
      { label: 'Create Customer Account', href: '#customer-home' },
      { label: 'Become an Assistant', href: '#customer-footer' },
      { label: 'Assistant Log In', href: '#customer-footer' },
    ],
  },
  {
    title: 'Support & Legal',
    links: [
      { label: 'Help Center', href: '#customer-footer' },
      { label: 'Frequently Asked Questions', href: '#customer-footer' },
      { label: 'Contact Us', href: '#customer-footer' },
      { label: 'Terms of Use', href: '#customer-footer' },
      { label: 'Privacy Policy', href: '#customer-footer' },
    ],
  },
];

export const CUSTOMER_FOOTER_LEGAL_LINKS = [
  { label: 'Accessibility', href: '#customer-footer' },
  { label: 'Safety guidelines', href: '#customer-footer' },
  { label: 'Privacy', href: '#customer-footer' },
  { label: 'Terms', href: '#customer-footer' },
];
