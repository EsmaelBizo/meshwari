import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MascotLoader from '../../components/shared/mascot-loader/mascot-loader';
import Reveal from '../../components/shared/reveal';
import { useTaskDetail } from '../../hooks/tasks/use-tasks';
import { getPersonDisplayName } from '../../components/auth/auth-navigation';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import { centsToUnits, formatDate } from '../../i18n/formatters';
import { MOCK_BOOKING_PAYMENT } from './data/booking-payment-data';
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
  booking = MOCK_BOOKING_PAYMENT,
  onPaymentSubmitted,
  onPayLater,
  onViewTaskDetails,
  onViewConfirmation,
}) {
  const { t, i18n } = useTranslation('dashboard');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const lang = i18n.resolvedLanguage || i18n.language;

  const taskId = parseTaskId(bookingId);
  const taskDetailQuery = useTaskDetail(taskId);

  const resolvedBooking = useMemo(() => {
    const task = taskDetailQuery.data;
    if (task) {
      const assistantName = getPersonDisplayName(task.assistant, '');
      const hours = Number(task.hours ?? 1);
      const hourlyRateUnits = centsToUnits(task.hourlyRate ?? 0);
      const serviceFeeUnits = centsToUnits((task.hourlyRate ?? 0) * hours);
      const expensesUnits = centsToUnits(task.expensesTotal ?? 0);
      const totalUnits = centsToUnits(task.totalPrice ?? 0);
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
        ...booking,
        isDemoValue: false,
        taskId: task.id,
        bookingReference: `MW-${task.id}`,
        statusKey: 'common:status.completed',
        totalAmount: totalUnits,
        hourlyRate: hourlyRateUnits,
        hours,
        expensesTotal: expensesUnits,
        lineItems,
        completedOnKey: undefined,
        completedOn: completedDate
          ? formatDate(completedDate, { language: lang })
          : '—',
        assistant: {
          name: assistantName,
          initials: getInitials(assistantName),
          serviceCategory: task.category?.name || booking.assistant.serviceCategory,
          verifiedLabelKey: 'bookingPayment.bookingDetails.assistant.verifiedLabel',
          rating: task.assistant?.assistantProfile?.ratingAvg
            ? Number(task.assistant.assistantProfile.ratingAvg).toFixed(1)
            : '5.0',
          completedTasks:
            task.assistant?.assistantProfile?.completedTasksCount ?? 0,
        },
        assistantName,
        serviceTitle: task.category?.name || booking.serviceTitle,
        taskDescription: task.description || booking.taskDescription,
        scheduledDate: task.scheduledAt
          ? formatDate(task.scheduledAt, { language: lang })
          : booking.scheduledDate,
        address: task.address || booking.address,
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
          ...booking.shamCashWallet,
          isDemoAccount: false,
        },
      };
    }

    return bookingId
      ? { ...booking, taskId, bookingReference: bookingId }
      : booking;
  }, [booking, bookingId, lang, t, taskDetailQuery.data]);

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
        <div className="msw-container py-12">
          <p className="text-sm text-[var(--color-error)]">
            {getLocalizedApiErrorMessage(taskDetailQuery.error, t)}
          </p>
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

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <div className="msw-container py-5 sm:py-6 lg:py-7">
        <header className="mb-6 sm:mb-7">
          <h1 className="msw-page-title">{t('bookingPayment.page.title')}</h1>
          <p className="mt-1.5 max-w-2xl text-sm sm:text-[15px] text-[var(--color-text-muted)]">
            {t('bookingPayment.page.subtitle')}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-7">
          <Reveal delay={1} className="lg:col-start-2 lg:row-start-1">
            <AmountDueCard booking={resolvedBooking} />
          </Reveal>

          <Reveal delay={0} className="lg:col-start-1 lg:row-start-1 lg:row-span-2">
            <PaymentMethodSection
              booking={resolvedBooking}
              onPaymentSubmitted={onPaymentSubmitted}
              onPayLater={onPayLater}
              onViewConfirmation={onViewConfirmation}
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
