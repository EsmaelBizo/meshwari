import mayaCollinsAvatar from '../assets/maya-collins-avatar.jpg';

/**
 * Isolated frontend mock data for the customer-facing Assistant Profile page.
 * Kept separate from JSX per CONTRIBUTING.md Section 9 so it can be replaced
 * with a TanStack React Query hook + API module once the backend contract is ready.
 */

export const CUSTOMER_SESSION_PREVIEW = {
  initials: 'SM',
  displayName: 'Sara M.',
  unreadNotificationsCount: 3,
  notifications: [
    {
      id: 'notif-1',
      title: 'Assistant available today',
      description: 'Maya Collins opened a 2:00 PM slot in Downtown.',
      time: '12m ago',
      unread: true,
    },
    {
      id: 'notif-2',
      title: 'Previous booking completed',
      description: 'Your pharmacy pickup receipt is ready to review.',
      time: '2h ago',
      unread: true,
    },
    {
      id: 'notif-3',
      title: 'Welcome to Meshwari',
      description: 'Explore verified local assistants for everyday errands.',
      time: 'Yesterday',
      unread: true,
    },
  ],
};

export const CUSTOMER_NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'services', label: 'Services', href: '#services', active: true },
  { id: 'my-bookings', label: 'My Bookings', href: '#my-bookings' },
  { id: 'support', label: 'Support', href: '#support' },
];

export const ASSISTANT_PROFILE_MOCK = {
  id: 'ast-maya-collins',
  name: 'Maya Collins',
  firstName: 'Maya',
  initials: 'MC',
  avatarUrl: mayaCollinsAvatar,
  experienceLevel: 'Experienced',
  specialtySummary: 'Shopping & local errands',
  rating: 4.9,
  totalReviews: 128,
  completedTasks: 124,
  location: 'Downtown',
  about:
    'Careful with details and proactive with updates. Maya helps with everyday shopping, checks before making substitutions, and keeps the handoff details clear.',
  startingRate: {
    amount: 18,
    currency: '$',
    unit: 'hour',
    disclaimer:
      "This is an illustrative starting rate, not a final quote. The final price depends on your task details and the assistant's response.",
  },
  availability: {
    label: 'Availability',
    value: 'Next listed availability: Today · 2:00 PM',
  },
  workArea: {
    label: 'Work area',
    value: 'Downtown and nearby neighborhoods',
  },
  goodToKnow: {
    label: 'Good to know',
    value:
      "You'll describe the task next, then review the request before sending.",
  },
  requestFootnote:
    "No booking is confirmed here. The assistant must respond, and you'll review the final offer before confirming.",
  howRequestingWorks: {
    title: 'How requesting works',
    description:
      "Choose the assistant, describe what you need, and send your request. They can accept or decline. If they accept, you'll review the final price before confirming.",
    supportCta: 'Need help? Contact support',
  },
  services: [
    {
      id: 'shopping-assistance',
      icon: 'shopping-cart',
      title: 'Shopping Assistance',
      description:
        'Shopping lists, groceries, daily essentials, and preference-based purchases.',
      accent: 'teal',
    },
    {
      id: 'pickup-drop-off',
      icon: 'package',
      title: 'Pickup & Drop-off',
      description:
        'Local pickups, parcels, documents, and clear handoff updates.',
      accent: 'lime',
    },
  ],
  skills: [
    { id: 'grocery-shopping', label: 'Grocery shopping', serviceId: 'shopping-assistance', featured: true },
    { id: 'daily-essentials', label: 'Daily essentials', serviceId: 'shopping-assistance', featured: false },
    { id: 'item-substitutions', label: 'Item substitutions', serviceId: 'shopping-assistance', featured: false },
    { id: 'parcel-pickup', label: 'Parcel pickup', serviceId: 'pickup-drop-off', featured: false },
    { id: 'clear-progress-updates', label: 'Clear progress updates', serviceId: 'pickup-drop-off', featured: false },
  ],
  ratingDistribution: [
    { stars: 5, percentage: 91, count: 116 },
    { stars: 4, percentage: 7, count: 9 },
    { stars: 3, percentage: 2, count: 3 },
    { stars: 2, percentage: 0, count: 0 },
    { stars: 1, percentage: 0, count: 0 },
  ],
  reviews: [
    {
      id: 'rev-1',
      authorName: 'Olivia Carter',
      authorInitials: 'OC',
      avatarTone: 'teal',
      rating: 5.0,
      date: 'Mar 18, 2025',
      timestamp: '2025-03-18',
      serviceId: 'shopping-assistance',
      serviceLabel: 'Shopping Assistance',
      comment:
        'Maya was thoughtful and efficient. She checked with me before substituting an item and sent the receipt right away. Great experience.',
    },
    {
      id: 'rev-2',
      authorName: 'Liam Patel',
      authorInitials: 'LP',
      avatarTone: 'blue',
      rating: 3.0,
      date: 'Mar 14, 2025',
      timestamp: '2025-03-14',
      serviceId: 'pickup-drop-off',
      serviceLabel: 'Pickup & Drop-off',
      comment:
        'The task was completed, but I would have appreciated an earlier update when the pickup time changed.',
    },
    {
      id: 'rev-3',
      authorName: 'Nadia Hassan',
      authorInitials: 'NH',
      avatarTone: 'lime',
      rating: 5.0,
      date: 'Mar 09, 2025',
      timestamp: '2025-03-09',
      serviceId: 'shopping-assistance',
      serviceLabel: 'Shopping Assistance',
      comment:
        'Picked up everything on my weekly grocery list, chose fresh produce carefully, and packed fragile items separately.',
    },
    {
      id: 'rev-4',
      authorName: 'Daniel Brooks',
      authorInitials: 'DB',
      avatarTone: 'teal',
      rating: 5.0,
      date: 'Mar 02, 2025',
      timestamp: '2025-03-02',
      serviceId: 'pickup-drop-off',
      serviceLabel: 'Pickup & Drop-off',
      comment:
        'Dropped off signed documents at the downtown office right on schedule and confirmed handoff with a clear note.',
    },
    {
      id: 'rev-5',
      authorName: 'Hannah Kim',
      authorInitials: 'HK',
      avatarTone: 'blue',
      rating: 4.0,
      date: 'Feb 24, 2025',
      timestamp: '2025-02-24',
      serviceId: 'shopping-assistance',
      serviceLabel: 'Shopping Assistance',
      comment:
        'Very polite and organized. One brand was out of stock, and she texted clear photo options before checking out.',
    },
    {
      id: 'rev-6',
      authorName: 'Omar Al-Mansoor',
      authorInitials: 'OA',
      avatarTone: 'lime',
      rating: 5.0,
      date: 'Feb 17, 2025',
      timestamp: '2025-02-17',
      serviceId: 'pickup-drop-off',
      serviceLabel: 'Pickup & Drop-off',
      comment:
        'Collected a parcel from the courier desk and delivered it smoothly to my building reception. Reliable communication throughout.',
    },
  ],
};
