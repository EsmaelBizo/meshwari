import { formatDate } from '../../../i18n/formatters';

/**
 * Local mock data and configuration constants for CreateRequestPage.
 * Kept isolated from components per CONTRIBUTING.md Section 9 so it can be
 * replaced by backend API responses / route state during integration.
 */

export const MOCK_CUSTOMER = {
  id: 'cust-sara-m',
  name: 'Sara M.',
  fullName: 'Sara Mansour',
  initials: 'SM',
  email: 'sara.mansour@example.com',
  savedAddress: '42 Al-Noor Street, Bldg 4, Apt 12, Downtown',
};

export const MOCK_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Maya Collins is available today',
    message: 'Your favorite shopping assistant opened morning slots for Nov 30.',
    time: '12m ago',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Previous errand completed',
    message: 'Pharmacy pickup receipt ($24.50) is ready to review in My Bookings.',
    amount: 24.5,
    time: '2h ago',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'New verified assistants nearby',
    message: '3 background-checked assistants joined in your delivery area.',
    time: 'Yesterday',
    unread: true,
  },
];

export const MOCK_ASSISTANTS = [
  {
    id: 'asst-maya-collins',
    firstName: 'Maya',
    fullName: 'Maya Collins',
    initials: 'MC',
    serviceName: 'Shopping Assistance',
    specialty: 'Shopping · Pickup & drop-off',
    rating: 4.9,
    reviewCount: 128,
    responseTime: 'Usually responds in ~15 min',
    completedTasks: 214,
    isOnline: true,
    verified: true,
    reviews: [
      {
        id: 'rev-1',
        author: 'Lina K.',
        rating: 5,
        date: 'Nov 18, 2026',
        timestamp: '2026-11-18',
        comment:
          'Picked the freshest produce and messaged me right away when my usual bread was out of stock. Super organized!',
      },
      {
        id: 'rev-2',
        author: 'Omar H.',
        rating: 5,
        date: 'Nov 10, 2026',
        timestamp: '2026-11-10',
        comment:
          'Fast, polite, and kept the receipt clearly itemized. Delivered right on time.',
      },
      {
        id: 'rev-3',
        author: 'Nadia R.',
        rating: 4.8,
        date: 'Nov 02, 2026',
        timestamp: '2026-11-02',
        comment:
          'Great communication throughout the shopping run. Will definitely book Maya again.',
      },
    ],
  },
  {
    id: 'asst-tariq-hassan',
    firstName: 'Tariq',
    fullName: 'Tariq Hassan',
    initials: 'TH',
    serviceName: 'Shopping Assistance',
    specialty: 'Groceries · Heavy lifting · Multi-store',
    rating: 4.8,
    reviewCount: 94,
    responseTime: 'Usually responds in ~20 min',
    completedTasks: 162,
    isOnline: true,
    verified: true,
    reviews: [
      {
        id: 'rev-4',
        author: 'Karim S.',
        rating: 5,
        date: 'Nov 21, 2026',
        timestamp: '2026-11-21',
        comment:
          'Handled a large weekly grocery order across two stores effortlessly. Everything arrived cold and intact.',
      },
      {
        id: 'rev-5',
        author: 'Dina A.',
        rating: 4.7,
        date: 'Nov 09, 2026',
        timestamp: '2026-11-09',
        comment:
          'Very reliable and careful with fragile items. Smooth drop-off.',
      },
    ],
  },
  {
    id: 'asst-layla-nasser',
    firstName: 'Layla',
    fullName: 'Layla Nasser',
    initials: 'LN',
    serviceName: 'Shopping & Errands',
    specialty: 'Organic groceries · Pharmacy · Returns',
    rating: 5.0,
    reviewCount: 76,
    responseTime: 'Usually responds in ~10 min',
    completedTasks: 118,
    isOnline: true,
    verified: true,
    reviews: [
      {
        id: 'rev-6',
        author: 'Rami F.',
        rating: 5,
        date: 'Nov 25, 2026',
        timestamp: '2026-11-25',
        comment:
          'Double-checked every brand and expiration date. Easily the best errand experience I have had.',
      },
      {
        id: 'rev-7',
        author: 'Hana M.',
        rating: 5,
        date: 'Nov 14, 2026',
        timestamp: '2026-11-14',
        comment:
          'Thoughtful progress updates and zero missing items.',
      },
    ],
  },
];

export const START_TIME_OPTIONS = [
  '08_00',
  '08_30',
  '09_00',
  '09_30',
  '10_00',
  '10_30',
  '11_00',
  '11_30',
  '12_00',
  '12_30',
  '13_00',
  '13_30',
  '14_00',
  '14_30',
  '15_00',
  '15_30',
  '16_00',
  '16_30',
  '17_00',
  '17_30',
  '18_00',
  '19_00',
  '20_00',
];

export const DURATION_OPTIONS = [
  '30m',
  '1h',
  '1_5h',
  '2h',
  '3h',
  '4h',
  'half_day',
];

export const SAMPLE_SHOPPING_LIST = [
  '• Milk — 2 cartons (full cream)',
  '• Whole-wheat bread — 1 loaf',
  '• Fresh apples — 6 pieces',
  '• Free-range eggs — 1 dozen',
].join('\n');

export const INITIAL_FORM_VALUES = {
  itemsList: '',
  preferredStore: '',
  deliveryAddress: '',
  preferredDate: '2026-11-30',
  preferredStartTime: '10_00',
  estimatedDuration: '2h',
  estimatedBudget: '60',
  sendProgressUpdates: true,
  additionalInstructions: '',
};

/**
 * Formats an ISO date string (YYYY-MM-DD) into a locale-aware readable label.
 */
export function formatDisplayDate(isoDate, language, notSelectedLabel = 'Not selected') {
  if (!isoDate) return notSelectedLabel;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return isoDate;
  return formatDate(date, {
    language,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Counts non-empty lines in the shopping list textarea.
 */
export function countShoppingItems(text) {
  if (!text || !text.trim()) return 0;
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean).length;
}
