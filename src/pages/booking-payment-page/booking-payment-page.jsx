import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CreditCard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import { getPersonDisplayName } from '../../components/auth/auth-navigation';
import MascotLoader from '../../components/shared/mascot-loader/mascot-loader';
import Reveal from '../../components/shared/reveal';
import Button from '../../components/ui/button';
import {
  buildBookingTrackingRoute,
  buildPaymentCompleteRoute,
  ROUTES,
} from '../../constants/route-name';
import { getTaskStatusTranslationKey, TASK_STATUS } from '../../constants/task-status';
import { useNotificationsList } from '../../hooks/notifications/use-notifications-api';
import { useTaskDetail } from '../../hooks/tasks/use-tasks';
import { centsToUnits, formatDate } from '../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import {
  clearTaskPaymentPending,
  findPaymentRejectionNotification,
  resolveTaskPaymentState,
  usePendingPayments,
} from '../../utils/pending-payments';
import PaymentMethodSection from './sections/payment-method-section/payment-method-section';
import AmountDueCard from './sections/payment-summary-section/components/amount-due-card';
import BookingDetailsCard from './sections/payment-summary-section/components/booking-details-card';
import TaskDetailsModal from './sections/payment-summary-section/components/task-details-modal';

function parseTaskId(bookingId) {
  if (!bookingId) return null;
  const cleaned = String(bookingId).replace(/^MW-/i, '').trim();
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null;
}

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * BookingPaymentPage
 * Customer post-task payment interface rendered inside CustomerLayout.
 * Connected to GET /tasks/:id and POST /payments/tasks/:taskId.
 */
export function BookingPaymentPage({
  bookingId,
  booking: initialBooking = null,
  onPaymentSubmitted,
  onTrackBooking,
  onPayLater,
  onViewTaskDetails,
}) {
  const { t, i18n } = useTranslation('dashboard');
  const navigate = useNavigate();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const lang = i18n.resolvedLanguage || i18n.language;

  const taskId = parseTaskId(bookingId);
  const taskDetailQuery = useTaskDetail(taskId);
  const pendingPayments = usePendingPayments();
  const hasLocalPending = Boolean(taskId && pendingPayments[String(taskId)]);
  const notificationsQuery = useNotificationsList(
    { page: 1, limit: 20 },
    { enabled: Boolean(taskId) && hasLocalPending }
  );

  useEffect(() => {
    const task = taskDetailQuery.data;
    if (!taskId || !task) return;
    if (String(task.status || '').toUpperCase() !== TASK_STATUS.AWAITING_PAYMENT) {
      clearTaskPaymentPending(taskId);
      return;
    }
    const localEntry = pendingPayments[String(taskId)];
    if (
      localEntry &&
      findPaymentRejectionNotification(
        notificationsQuery.data?.items,
        taskId,
        localEntry.submittedAtIso
      )
    ) {
      clearTaskPaymentPending(taskId);
    }
  }, [notificationsQuery.data?.items, pendingPayments, taskDetailQuery.data, taskId]);

  const pendingPaymentState = useMemo(
    () => resolveTaskPaymentState(taskDetailQuery.data, pendingPayments),
    [pendingPayments, taskDetailQuery.data]
  );

  useEffect(() => {
    if (taskId && pendingPaymentState.isRejected) {
      clearTaskPaymentPending(taskId);
    }
  }, [pendingPaymentState.isRejected, taskId]);

  const resolvedBooking = useMemo(() => {
    const task = taskDetailQuery.data;
    if (task) {
      const assistantName = getPersonDisplayName(task.assistant, '');
      const assistantProfile = task.assistant?.assistantProfile || {};
      const ratingCount = Number(assistantProfile.ratingCount ?? 0);
      const hours = Number(task.hours ?? 1);
      const taskHourlyRateCents = Number(task.hourlyRate);
      const categoryHourlyRateCents = Number(task.category?.hourlyRate);
      const hourlyRateCents =
        Number.isFinite(taskHourlyRateCents) && taskHourlyRateCents > 0
          ? taskHourlyRateCents
          : Number.isFinite(categoryHourlyRateCents) && categoryHourlyRateCents > 0
            ? categoryHourlyRateCents
            : 0;
      const hourlyRateUnits = centsToUnits(hourlyRateCents);
      const serviceFeeUnits = centsToUnits(hourlyRateCents * hours);
      const expensesUnits = centsToUnits(task.expensesTotal ?? 0);
      const reportedTotalCents = Number(task.totalPrice);
      const totalCents =
        Number.isFinite(reportedTotalCents) && reportedTotalCents > 0
          ? reportedTotalCents
          : hourlyRateCents * hours + Number(task.expensesTotal ?? 0);
      const totalUnits = centsToUnits(totalCents);
      const completedDate = task.completedAt || task.updatedAt || task.scheduledAt;

      const lineItems = [
        {
          id: 'service-fee',
          labelKey: 'bookingPayment.amountDue.lineItems.serviceFee.label',
          descriptionKey: 'bookingPayment.amountDue.lineItems.serviceFee.description',
          amount: serviceFeeUnits,
        },
        ...(expensesUnits > 0
          ? [
              {
                id: 'expenses',
                labelKey: 'bookingPayment.amountDue.lineItems.expenses.label',
                descriptionKey: 'bookingPayment.amountDue.lineItems.expenses.description',
                amount: expensesUnits,
              },
            ]
          : []),
      ];

      const approvedExpenses = Array.isArray(task.expenses)
        ? task.expenses
            .filter((e) => e.status === 'APPROVED')
            .map((e) => ({
              id: String(e.id),
              name: e.description,
              price: centsToUnits(e.amount ?? 0),
            }))
        : [];

      return {
        currency: 'USD',
        taskId: task.id,
        bookingReference: `MW-${task.id}`,
        statusKey: pendingPaymentState.isPendingApproval
          ? 'dashboard:bookingTracking.actions.paymentAwaitingApprovalBadge'
          : `common:status.${getTaskStatusTranslationKey(
              task.status || TASK_STATUS.COMPLETED
            )}`,
        statusIntent: pendingPaymentState.isPendingApproval ? 'warning' : 'primary',
        totalAmount: totalUnits,
        hourlyRate: hourlyRateUnits,
        hours,
        expensesTotal: expensesUnits,
        lineItems,
        completedOn: completedDate
          ? formatDate(completedDate, { language: lang })
          : '—',
        assistant: {
          name: assistantName || t('common:roles.assistant', { defaultValue: 'Assistant' }),
          initials: getInitials(assistantName),
          serviceCategory: task.category?.name || '',
          verifiedLabelKey: 'bookingPayment.bookingDetails.assistant.verifiedLabel',
          rating:
            ratingCount > 0 && Number.isFinite(Number(assistantProfile.ratingAvg))
              ? Number(assistantProfile.ratingAvg).toFixed(1)
              : null,
          completedTasks: Number(assistantProfile.completedTasksCount ?? 0) || 0,
        },
        assistantName,
        serviceTitle: task.category?.name || '',
        taskDescription: task.description || '',
        scheduledDate: task.scheduledAt
          ? formatDate(task.scheduledAt, { language: lang })
          : '—',
        address: task.address || '—',
        taskDetails: {
          title: task.category?.name || t('bookingPayment.taskModal.title'),
          pickupLocation: task.pickupAddress || task.preferredStore || task.address || '—',
          dropoffLocation: task.address || '—',
          timing: task.scheduledAt
            ? formatDate(task.scheduledAt, { language: lang })
            : '—',
          notes: task.description || '',
          purchasedItems: approvedExpenses,
        },
        shamCashWallet: {
          accountHolderKey: 'bookingPayment.methods.shamCash.accountHolderValue',
          accountNumber: import.meta.env.VITE_SHAM_CASH_ACCOUNT || 'SY-MSW-904821',
          isDemoAccount: false,
        },
      };
    }

    return initialBooking;
  }, [initialBooking, lang, pendingPaymentState.isPendingApproval, t, taskDetailQuery.data]);

  const handleViewTaskDetails = () => {
    if (onViewTaskDetails) {
      onViewTaskDetails(resolvedBooking);
      return;
    }
    setIsTaskModalOpen(true);
  };

  if (taskId && taskDetailQuery.isError) {
    return (
      <div className="bg-[var(--color-background)] text-[var(--color-text-primary)]">
        <div className="msw-container py-12 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[var(--color-error)]" aria-hidden="true" />
          <p className="mt-3 text-sm text-[var(--color-error)]">
            {getLocalizedApiErrorMessage(taskDetailQuery.error, t)}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => taskDetailQuery.refetch()}
            className="mt-4"
          >
            {t('common:actions.retry', { defaultValue: 'Retry' })}
          </Button>
        </div>
      </div>
    );
  }

  if (taskId && taskDetailQuery.isLoading) {
    return (
      <div className="bg-[var(--color-background)] text-[var(--color-text-primary)]">
        <div className="msw-container py-12">
          <MascotLoader size="medium" />
        </div>
      </div>
    );
  }

  if (
    taskDetailQuery.data &&
    String(taskDetailQuery.data.status).toUpperCase() !== TASK_STATUS.AWAITING_PAYMENT
  ) {
    const refId = bookingId || String(taskDetailQuery.data.id);
    const nextRoute =
      String(taskDetailQuery.data.status).toUpperCase() === TASK_STATUS.COMPLETED
        ? buildPaymentCompleteRoute(refId)
        : buildBookingTrackingRoute(refId);
    return <Navigate to={nextRoute} replace />;
  }

  if (!resolvedBooking) {
    return (
      <div className="bg-[var(--color-background)] text-[var(--color-text-primary)]">
        <div className="msw-container py-16 text-center">
          <CreditCard className="mx-auto h-10 w-10 text-[var(--color-primary-text)]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-xl font-bold text-[var(--color-text-primary)]">
            {t('bookingPayment.page.emptyTitle', { defaultValue: 'Booking not found' })}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            {t('bookingPayment.page.emptySubtitle', {
              defaultValue: 'Select a booking awaiting payment from My Bookings.',
            })}
          </p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => navigate(ROUTES.CUSTOMER_BOOKINGS)}
            className="mt-5"
          >
            {t('common:nav.myBookings', { defaultValue: 'My Bookings' })}
          </Button>
        </div>
      </div>
    );
  }

  const isAwaitingApproval = pendingPaymentState.isPendingApproval;

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <div className="msw-container py-5 sm:py-6 lg:py-7">
        <header className="mb-6 sm:mb-7">
          <h1 className="msw-page-title">
            {isAwaitingApproval
              ? t('bookingPayment.page.pendingTitle')
              : t('bookingPayment.page.title')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm sm:text-[15px] text-[var(--color-text-muted)]">
            {isAwaitingApproval
              ? t('bookingPayment.page.pendingSubtitle')
              : t('bookingPayment.page.subtitle')}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-7">
          <Reveal delay={1} className="lg:col-start-2 lg:row-start-1">
            <AmountDueCard booking={resolvedBooking} />
          </Reveal>

          <Reveal delay={0} className="lg:col-start-1 lg:row-start-1 lg:row-span-2">
            <PaymentMethodSection
              booking={resolvedBooking}
              pendingPaymentState={pendingPaymentState}
              onPaymentSubmitted={onPaymentSubmitted}
              onTrackBooking={
                onTrackBooking ||
                ((_payment, target) =>
                  navigate(
                    buildBookingTrackingRoute(
                      target?.bookingReference || bookingId || ''
                    )
                  ))
              }
              onPayLater={onPayLater}
            />
          </Reveal>

          <Reveal delay={2} className="lg:col-start-2 lg:row-start-2">
            <BookingDetailsCard
              booking={resolvedBooking}
              onViewTaskDetails={handleViewTaskDetails}
            />
          </Reveal>
        </div>
      </div>

      <TaskDetailsModal
        booking={resolvedBooking}
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
      />
    </div>
  );
}

export default BookingPaymentPage;
