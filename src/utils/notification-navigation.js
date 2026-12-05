import {
  buildBookingPaymentRoute,
  buildBookingTrackingRoute,
  buildPaymentCompleteRoute,
  ROUTES,
} from '../constants/route-name';
import { TASK_STATUS } from '../constants/task-status';

const SAFE_INTERNAL_ROUTE_RE = /^\/(?!\/)[^\\]*$/;

export function isSafeInternalRoute(route) {
  return typeof route === 'string' && SAFE_INTERNAL_ROUTE_RE.test(route);
}

function extractNumericTaskId(item) {
  const candidate =
    item?.taskId ??
    item?.data?.taskId ??
    item?.meta?.taskId ??
    item?.metadata?.taskId ??
    item?.referenceId;
  const cleaned = String(candidate ?? '').replace(/^MW-/i, '').trim();
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null;
}

export function resolveNotificationTarget(item, role = 'CLIENT') {
  if (!item) return null;

  const explicitRoute =
    item.targetRoute ||
    item.actionPath ||
    item.data?.targetRoute ||
    item.meta?.targetRoute;

  if (isSafeInternalRoute(explicitRoute)) {
    return { to: explicitRoute };
  }

  const taskId = extractNumericTaskId(item);
  const rawStatus = String(
    item.taskStatus ?? item.data?.taskStatus ?? item.meta?.taskStatus ?? item.status ?? ''
  )
    .trim()
    .toUpperCase();
  const type = String(item.type || item.category || item.event || '').toLowerCase();
  const titleText = String(item.title || item.message || item.body || '').toLowerCase();
  const normalizedRole = String(role || '').toUpperCase();

  if (normalizedRole === 'ASSISTANT') {
    if (
      type.includes('settlement') ||
      type.includes('wallet') ||
      type.includes('payout') ||
      type.includes('earning') ||
      rawStatus === TASK_STATUS.COMPLETED
    ) {
      return { to: ROUTES.ASSISTANT_EARNINGS };
    }

    if (
      type.includes('verif') ||
      type.includes('document') ||
      type.includes('application') ||
      type.includes('onboarding')
    ) {
      return { to: ROUTES.ASSISTANT_APPLICATION_STATUS };
    }

    if (taskId) {
      if (rawStatus === TASK_STATUS.PENDING || type.includes('offer')) {
        return { to: ROUTES.ASSISTANT_DASHBOARD };
      }
      if (
        rawStatus === TASK_STATUS.PENDING_CLIENT_REVIEW ||
        rawStatus === TASK_STATUS.AWAITING_PAYMENT ||
        type.includes('expense') ||
        type.includes('completion')
      ) {
        return { to: ROUTES.TASK_COMPLETION, state: { taskId } };
      }
      if (
        rawStatus === TASK_STATUS.ACCEPTED ||
        rawStatus === TASK_STATUS.ON_THE_WAY ||
        rawStatus === TASK_STATUS.IN_PROGRESS ||
        type.includes('task') ||
        type.includes('step') ||
        type.includes('message') ||
        type.includes('chat')
      ) {
        return { to: ROUTES.ACTIVE_TASK, state: { taskId } };
      }
      return { to: ROUTES.ACTIVE_TASK, state: { taskId } };
    }

    return { to: ROUTES.ASSISTANT_DASHBOARD };
  }

  if (taskId) {
    const bookingReference = `MW-${taskId}`;
    const isPaymentConfirmedText =
      type.includes('review') ||
      type.includes('receipt') ||
      type.includes('approved') ||
      titleText.includes('approved') ||
      titleText.includes('confirmed') ||
      titleText.includes('completed') ||
      titleText.includes('تأكيد الدفع') ||
      titleText.includes('اعتماد الدفع') ||
      titleText.includes('تقييم');

    if (rawStatus === TASK_STATUS.COMPLETED || isPaymentConfirmedText) {
      return { to: buildPaymentCompleteRoute(bookingReference) };
    }
    if (
      rawStatus === TASK_STATUS.AWAITING_PAYMENT ||
      type.includes('pay') ||
      titleText.includes('payment') ||
      titleText.includes('دفع')
    ) {
      return { to: buildBookingPaymentRoute(bookingReference) };
    }
    return { to: buildBookingTrackingRoute(bookingReference) };
  }

  if (type.includes('pay')) {
    return { to: ROUTES.CUSTOMER_BOOKINGS };
  }
  if (type.includes('support') || type.includes('ticket')) {
    return { to: ROUTES.CUSTOMER_PROFILE_SUPPORT };
  }
  if (type.includes('task') || type.includes('booking') || type.includes('offer')) {
    return { to: ROUTES.CUSTOMER_BOOKINGS };
  }

  return { to: ROUTES.CUSTOMER_NOTIFICATIONS };
}
