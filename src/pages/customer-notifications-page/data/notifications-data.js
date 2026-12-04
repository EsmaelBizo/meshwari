import { ROUTES, buildBookingTrackingRoute, buildPaymentCompleteRoute } from '../../../constants/route-name';

/**
 * Local mock data and configuration for CustomerNotificationsPage.
 * Text fields use i18next keys in `dashboard:customerNotifications.*`.
 */

export const NOTIFICATION_TABS = [
  { id: 'all', labelKey: 'customerNotifications.toolbar.tabs.all' },
  { id: 'unread', labelKey: 'customerNotifications.toolbar.tabs.unread' },
];

export const NOTIFICATION_CATEGORIES = [
  { id: 'all', labelKey: 'customerNotifications.toolbar.categories.all' },
  { id: 'action', labelKey: 'customerNotifications.toolbar.categories.action' },
  { id: 'bookings', labelKey: 'customerNotifications.toolbar.categories.bookings' },
  { id: 'payments', labelKey: 'customerNotifications.toolbar.categories.payments' },
  { id: 'support', labelKey: 'customerNotifications.toolbar.categories.support' },
];

export const NOTIFICATION_GROUP_KEYS = {
  today: 'customerNotifications.groups.today',
  earlier: 'customerNotifications.groups.earlier',
};

/**
 * Semantic visual styles mapped to Meshwari CSS design tokens (Light & Dark compatible).
 */
export const NOTIFICATION_TONES = {
  amber: {
    iconBg: 'bg-[var(--color-warning-bg)]',
    iconColor: 'text-[var(--color-warning)]',
    badgeIntent: 'warning',
  },
  blue: {
    iconBg: 'bg-[var(--color-info-bg)]',
    iconColor: 'text-[var(--color-info)]',
    badgeIntent: 'info',
  },
  green: {
    iconBg: 'bg-[var(--color-success-bg)]',
    iconColor: 'text-[var(--color-success)]',
    badgeIntent: 'success',
  },
  red: {
    iconBg: 'bg-[var(--color-error-bg)]',
    iconColor: 'text-[var(--color-error)]',
    badgeIntent: 'error',
  },
  teal: {
    iconBg: 'bg-[var(--color-primary-soft)]',
    iconColor: 'text-[var(--color-primary-text)]',
    badgeIntent: 'primary',
  },
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-mw-2048-offer',
    i18nKey: 'offer2048',
    group: 'today',
    category: 'action',
    icon: 'calendar-check',
    tone: 'amber',
    unread: true,
    referenceId: '#MW-2048',
    detail: {
      assistantName: 'Maya K.',
      feeBreakdown: [
        { labelKey: 'fee1Label', value: '18,000 SYP' },
        { labelKey: 'fee2Label', value: '4,000 SYP' },
        { labelKey: 'feeTotalLabel', value: '22,000 SYP', isTotal: true },
      ],
      isOfferAction: true,
    },
  },
  {
    id: 'notif-mw-2045-progress',
    i18nKey: 'progress2045',
    group: 'today',
    category: 'bookings',
    icon: 'truck',
    tone: 'blue',
    unread: true,
    referenceId: '#MW-2045',
    isLive: true,
    targetRoute: buildBookingTrackingRoute('MW-2045'),
    detail: {
      assistantName: 'Maya K.',
      timeline: [
        { labelKey: 'step1Label', timeKey: 'step1Time', done: true },
        { labelKey: 'step2Label', timeKey: 'step2Time', done: true },
        { labelKey: 'step3Label', timeKey: 'step3Time', current: true },
        { labelKey: 'step4Label', timeKey: 'step4Time', done: false },
      ],
    },
  },
  {
    id: 'notif-mw-1983-receipt',
    i18nKey: 'receipt1983',
    group: 'earlier',
    category: 'payments',
    icon: 'wallet',
    tone: 'green',
    unread: false,
    referenceId: '#MW-1983',
    targetRoute: buildPaymentCompleteRoute('MW-1983'),
    detail: {
      assistantName: 'Tariq H.',
      feeBreakdown: [
        { labelKey: 'fee1Label', value: '15,000 SYP' },
        { labelKey: 'fee2Label', value: '1,500 SYP' },
        { labelKey: 'feeTotalLabel', value: '16,500 SYP', isTotal: true },
      ],
    },
  },
  {
    id: 'notif-mw-2051-reminder',
    i18nKey: 'reminder2051',
    group: 'earlier',
    category: 'bookings',
    icon: 'clock',
    tone: 'blue',
    unread: true,
    referenceId: '#MW-2051',
    targetRoute: buildBookingTrackingRoute('MW-2051'),
    detail: {
      assistantName: 'Rami A.',
    },
  },
  {
    id: 'notif-sup-431-reply',
    i18nKey: 'support431',
    group: 'earlier',
    category: 'support',
    icon: 'message-square',
    tone: 'blue',
    unread: false,
    referenceId: '#SUP-431',
    targetRoute: ROUTES.CUSTOMER_PROFILE_SUPPORT,
    detail: {},
  },
  {
    id: 'notif-account-verified',
    i18nKey: 'verifiedAccount',
    group: 'earlier',
    category: 'support',
    icon: 'shield-check',
    tone: 'green',
    unread: false,
    referenceId: null,
    targetRoute: ROUTES.CUSTOMER_PROFILE_SUPPORT,
    detail: {},
  },
  {
    id: 'notif-mw-1870-cancelled',
    i18nKey: 'cancelled1870',
    group: 'earlier',
    category: 'bookings',
    icon: 'alert-triangle',
    tone: 'red',
    unread: false,
    referenceId: '#MW-1870',
    targetRoute: buildBookingTrackingRoute('MW-1870'),
    detail: {},
  },
  {
    id: 'notif-mw-1864-confirmed',
    i18nKey: 'confirmed1864',
    group: 'earlier',
    category: 'bookings',
    icon: 'calendar-check',
    tone: 'teal',
    unread: false,
    referenceId: '#MW-1864',
    targetRoute: buildBookingTrackingRoute('MW-1864'),
    detail: {
      assistantName: 'Maya K.',
    },
  },
];
