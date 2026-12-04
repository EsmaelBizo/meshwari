/**
 * Centralized route paths and landing page section anchors.
 * Follow CONTRIBUTING.md Section 11: avoid duplicating route strings across components.
 */
export const ROUTES = {
  // Public
  LANDING: '/',

  // Authentication
  LOGIN: '/login',
  SIGNUP: '/signup',

  // Assistant Onboarding (Steps 1–6)
  ASSISTANT_ONBOARDING: '/assistant/onboarding',
  ASSISTANT_REGISTRATION: '/assistant/onboarding/register',
  ASSISTANT_PERSONAL_INFO: '/assistant/onboarding/personal-info',
  ASSISTANT_IDENTITY_VERIFICATION: '/assistant/onboarding/verify',
  ASSISTANT_SERVICES_SETUP: '/assistant/onboarding/services',
  ASSISTANT_AVAILABILITY: '/assistant/onboarding/availability',
  ASSISTANT_APPLICATION_STATUS: '/assistant/onboarding/status',

  // Customer Workspace
  CUSTOMER_DASHBOARD: '/customer',
  FIND_ASSISTANTS: '/customer/assistants',
  ASSISTANT_PROFILE: '/customer/assistants/:assistantId',
  CREATE_REQUEST: '/customer/create-request',
  CUSTOMER_BOOKINGS: '/customer/bookings',
  BOOKING_TRACKING: '/customer/bookings/:bookingId',
  BOOKING_PAYMENT: '/customer/bookings/:bookingId/payment',
  PAYMENT_COMPLETE: '/customer/bookings/:bookingId/payment-complete',
  CUSTOMER_NOTIFICATIONS: '/customer/notifications',
  CUSTOMER_PROFILE_SUPPORT: '/customer/support',

  // Assistant Workspace
  ASSISTANT_DASHBOARD: '/assistant',
  ACTIVE_TASK: '/assistant/active-task',
  TASK_COMPLETION: '/assistant/completion',
  ASSISTANT_EARNINGS: '/assistant/earnings',
  ASSISTANT_PROFILE_SETTINGS: '/assistant/profile',

  // Admin Dashboard Application
  ADMIN_ROOT: '/admin',
  ADMIN_LOGIN: '/admin/login',
  ADMIN_UNAUTHORIZED: '/admin/unauthorized',
  ADMIN_OVERVIEW: '/admin/overview',
  ADMIN_REQUESTS: '/admin/requests',
  ADMIN_USERS: '/admin/users',
  ADMIN_CATEGORIES_SUPPORT: '/admin/categories-support',
  ADMIN_FINANCE_QUALITY: '/admin/finance-quality',
};

export const buildAssistantProfileRoute = (assistantId = 'maya-collins') =>
  `/customer/assistants/${encodeURIComponent(assistantId)}`;

export const buildBookingTrackingRoute = (bookingId = 'MW-4821') =>
  `/customer/bookings/${encodeURIComponent(bookingId)}`;

export const buildBookingPaymentRoute = (bookingId = 'MW-10284') =>
  `/customer/bookings/${encodeURIComponent(bookingId)}/payment`;

export const buildPaymentCompleteRoute = (bookingId = 'MW-10284') =>
  `/customer/bookings/${encodeURIComponent(bookingId)}/payment-complete`;

export const LANDING_SECTIONS = {
  HOME: 'home',
  SERVICES: 'services',
  HOW_IT_WORKS: 'how-it-works',
  TRUST: 'trust',
  RUNNER: 'runner',
};

export const LANDING_ANCHORS = {
  HOME: `#${LANDING_SECTIONS.HOME}`,
  SERVICES: `#${LANDING_SECTIONS.SERVICES}`,
  HOW_IT_WORKS: `#${LANDING_SECTIONS.HOW_IT_WORKS}`,
  TRUST: `#${LANDING_SECTIONS.TRUST}`,
  RUNNER: `#${LANDING_SECTIONS.RUNNER}`,
};
