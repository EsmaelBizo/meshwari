import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Receipt,
  Star,
  XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import MascotLoader from '../../components/shared/mascot-loader/mascot-loader';
import Reveal from '../../components/shared/reveal';
import TaskChatDrawer from '../../components/shared/task-chat-drawer';
import Badge from '../../components/ui/badge';
import Button from '../../components/ui/button';
import {
  buildBookingPaymentRoute,
  buildBookingTrackingRoute,
  buildPaymentCompleteRoute,
  ROUTES,
} from '../../constants/route-name';
import { TASK_STATUS } from '../../constants/task-status';
import { centsToUnits, formatCurrency } from '../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import AssistantProfileModal from './components/assistant-profile-modal';
import AssistantLocationMap from './components/assistant-location-map';
import BookingTrackingHeader from './components/booking-tracking-header';
import { useBookingTracking } from './hooks/use-booking-tracking';
import BookingSidebarSection from './sections/booking-sidebar-section/booking-sidebar-section';
import LatestUpdatesSection from './sections/latest-updates-section/latest-updates-section';
import TaskDetailsSection from './sections/task-details-section/task-details-section';
import TaskProgressSection from './sections/task-progress-section/task-progress-section';

/**
 * BookingTrackingPage
 *
 * Customer-facing live tracking view for a confirmed, in-progress Meshwari booking.
 * Pass `showHeader={false}` when rendering inside a shared CustomerLayout to avoid
 * duplicating global navigation.
 */
export function BookingTrackingPage({ showHeader = true, initialBooking = null }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const {
    booking,
    tasksList,
    setSelectedTaskId,
    isLoading,
    error,
    actionError,
    isMutating,
    refetch,
    isCheckingUpdates,
    lastCheckedLabel,
    updateFeedback,
    copiedReference,
    isAssistantModalOpen,
    setIsAssistantModalOpen,
    handleCheckForUpdates,
    handleUpdateNotes,
    handleCopyReference,
    approveExpense,
    rejectExpense,
    approveCompletion,
    cancelBooking,
  } = useBookingTracking(initialBooking);

  const expenses = booking?.expenses || [];
  const hasPendingExpenses = expenses.some((exp) => exp.status === 'PENDING');
  const canApproveCompletion = booking?.status === TASK_STATUS.PENDING_CLIENT_REVIEW;
  const canPay = booking?.status === TASK_STATUS.AWAITING_PAYMENT;
  const isPaymentPendingApproval =
    canPay && Boolean(booking?.isPaymentPendingApproval);
  const isCompleted = booking?.status === TASK_STATUS.COMPLETED;
  const canCancel =
    booking?.status === TASK_STATUS.PENDING || booking?.status === TASK_STATUS.ACCEPTED;
  const canTrackAssistant =
    booking?.status === TASK_STATUS.ON_THE_WAY ||
    booking?.status === TASK_STATUS.IN_PROGRESS;

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showHeader && (
        <BookingTrackingHeader
          onOpenSupport={() => navigate(ROUTES.CUSTOMER_PROFILE_SUPPORT)}
        />
      )}

      <main className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        {/* Page Heading + Booking Switcher */}
        <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)] sm:text-3xl lg:text-[34px]">
              {t('bookingTracking.page.title')}
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-muted)] sm:text-base">
              {t('bookingTracking.page.subtitle')}
            </p>
          </div>

          {tasksList.length > 1 && booking && (
            <div className="w-full sm:w-72">
              <label
                htmlFor="booking-switcher"
                className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]"
              >
                {t('bookingTracking.page.selectBooking', {
                  defaultValue: 'Select booking',
                })}
              </label>
              <select
                id="booking-switcher"
                value={booking.id}
                onChange={(event) => {
                  const nextId = Number(event.target.value);
                  setSelectedTaskId(nextId);
                  navigate(buildBookingTrackingRoute(`MW-${nextId}`));
                }}
                className="block h-10 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm font-medium text-[var(--color-text-primary)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
              >
                {(() => {
                  const activeGroup = tasksList.filter(
                    (item) =>
                      item.status !== TASK_STATUS.COMPLETED &&
                      item.status !== TASK_STATUS.CANCELLED &&
                      item.status !== TASK_STATUS.REJECTED
                  );
                  const pastGroup = tasksList.filter(
                    (item) =>
                      item.status === TASK_STATUS.COMPLETED ||
                      item.status === TASK_STATUS.CANCELLED ||
                      item.status === TASK_STATUS.REJECTED
                  );
                  return (
                    <>
                      {activeGroup.length > 0 && (
                        <optgroup
                          label={t('bookingTracking.page.activeBookingsGroup', {
                            defaultValue: 'Active bookings',
                          })}
                        >
                          {activeGroup.map((item) => (
                            <option key={item.id} value={item.id}>
                              MW-{item.id} · {item.category?.name || item.description || `#${item.id}`}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {pastGroup.length > 0 && (
                        <optgroup
                          label={t('bookingTracking.page.completedBookingsGroup', {
                            defaultValue: 'Completed & past bookings',
                          })}
                        >
                          {pastGroup.map((item) => (
                            <option key={item.id} value={item.id}>
                              MW-{item.id} · {item.category?.name || item.description || `#${item.id}`}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </>
                  );
                })()}
              </select>
            </div>
          )}
        </header>

        {isLoading ? (
          <div className="py-12">
            <MascotLoader
              isLoading
              size="large"
              message={t('common:states.loading', { defaultValue: 'Loading...' })}
            />
          </div>
        ) : error ? (
          <section
            role="alert"
            className="mx-auto max-w-lg rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]"
          >
            <AlertCircle className="mx-auto h-10 w-10 text-[var(--color-error)]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
              {getLocalizedApiErrorMessage(error, t)}
            </p>
            <Button type="button" variant="primary" size="sm" onClick={refetch} className="mt-5">
              {t('common:actions.retry', { defaultValue: 'Retry' })}
            </Button>
          </section>
        ) : !booking ? (
          <section className="mx-auto max-w-lg rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <ClipboardList className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-[var(--color-text-primary)]">
              {t('bookingTracking.page.emptyTitle', { defaultValue: 'No bookings yet' })}
            </h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              {t('bookingTracking.page.emptySubtitle', {
                defaultValue: 'When you create a task request, live progress tracking will appear here.',
              })}
            </p>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => navigate(ROUTES.FIND_ASSISTANTS)}
              className="mt-5"
            >
              {t('common:nav.findAssistants', { defaultValue: 'Find assistants' })}
            </Button>
          </section>
        ) : (
          <>
            {actionError && (
              <div
                role="alert"
                className="mb-5 flex items-center gap-2 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-3 text-sm text-[var(--color-error)]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Two-column layout on desktop */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
              {/* Primary Start Column */}
              <div className="space-y-6">
                <Reveal delay={0}>
                  <TaskProgressSection booking={booking} />
                </Reveal>

                {canTrackAssistant && (
                  <Reveal delay={0.5}>
                    <AssistantLocationMap status={booking.status} />
                  </Reveal>
                )}

                {/* Live Customer Actions & Expenses Review */}
                {(expenses.length > 0 || canApproveCompletion || canPay || canCancel || isCompleted) && (
                  <Reveal delay={0}>
                    <section className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Receipt className="h-5 w-5 text-[var(--color-primary-text)]" aria-hidden="true" />
                          <h2 className="font-display text-lg font-semibold text-[var(--color-text-primary)]">
                            {t('bookingTracking.actions.heading', {
                              defaultValue: 'Expenses & booking actions',
                            })}
                          </h2>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {canApproveCompletion && (
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              disabled={isMutating || hasPendingExpenses}
                              onClick={approveCompletion}
                            >
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              {t('bookingTracking.actions.approveCompletion', {
                                defaultValue: 'Approve completion',
                              })}
                            </Button>
                          )}
                          {canPay && !isPaymentPendingApproval && (
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => navigate(buildBookingPaymentRoute(booking.reference))}
                            >
                              <CreditCard className="h-4 w-4" aria-hidden="true" />
                              {t('bookingTracking.actions.proceedToPayment', {
                                defaultValue: 'Proceed to payment',
                              })}
                            </Button>
                          )}
                          {isPaymentPendingApproval && (
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge intent="warning" size="md" dot>
                                {t('bookingTracking.actions.paymentAwaitingApprovalBadge')}
                              </Badge>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(buildBookingPaymentRoute(booking.reference))}
                              >
                                <Clock className="h-4 w-4" aria-hidden="true" />
                                {t('bookingTracking.actions.viewPaymentStatus')}
                              </Button>
                            </div>
                          )}
                          {isCompleted && (
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => navigate(buildPaymentCompleteRoute(booking.reference))}
                            >
                              <Star
                                className="h-4 w-4 fill-[#F5B400] text-[#F5B400]"
                                aria-hidden="true"
                              />
                              {booking.hasReview
                                ? t('bookingTracking.actions.viewReceiptAndReview')
                                : t('bookingTracking.actions.rateAssistantAndReceipt')}
                            </Button>
                          )}
                          {canCancel && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isMutating}
                              onClick={() =>
                                cancelBooking(
                                  t('bookingTracking.actions.defaultCancelReason', {
                                    defaultValue: 'Cancelled by customer',
                                  })
                                )
                              }
                            >
                              <XCircle className="h-4 w-4" aria-hidden="true" />
                              {t('bookingTracking.actions.cancelBooking', {
                                defaultValue: 'Cancel request',
                              })}
                            </Button>
                          )}
                        </div>
                      </div>

                      {isPaymentPendingApproval && (
                        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-3.5 text-xs leading-relaxed text-[var(--color-text-primary)]">
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]" aria-hidden="true" />
                          <span>
                            {t('bookingTracking.actions.paymentAwaitingApprovalHint')}
                          </span>
                        </div>
                      )}

                      {canPay && !isPaymentPendingApproval && booking?.isPaymentRejected && (
                        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] p-3.5 text-xs leading-relaxed text-[var(--color-error)]">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            {booking.paymentRejectionReason ||
                              t('bookingTracking.actions.paymentRejectedHint')}
                          </span>
                        </div>
                      )}

                      {isCompleted && !booking.hasReview && (
                        <p className="mt-2 text-xs text-[var(--color-primary-text)] font-medium">
                          {t('bookingTracking.actions.completedReviewHint')}
                        </p>
                      )}

                      {canApproveCompletion && hasPendingExpenses && (
                        <p className="mt-2 text-xs text-[var(--color-warning)]">
                          {t('bookingTracking.actions.reviewExpensesFirst', {
                            defaultValue:
                              'Please approve or reject all pending expenses before approving task completion.',
                          })}
                        </p>
                      )}

                      {expenses.length > 0 && (
                        <ul className="mt-4 divide-y divide-[var(--color-divider)] rounded-xl border border-[var(--color-divider)]">
                          {expenses.map((exp) => {
                            const amountUnits = centsToUnits(exp.amount ?? 0);
                            const statusIntent =
                              exp.status === 'APPROVED'
                                ? 'success'
                                : exp.status === 'REJECTED'
                                  ? 'error'
                                  : 'warning';
                            return (
                              <li
                                key={exp.id}
                                className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-sm"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="font-semibold text-[var(--color-text-primary)]">
                                    {exp.description}
                                  </p>
                                  <p className="text-xs text-[var(--color-text-muted)]">
                                    {formatCurrency(amountUnits, { language })}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge intent={statusIntent} size="sm">
                                    {t(`common:status.${String(exp.status || 'PENDING').toLowerCase()}`, {
                                      defaultValue: exp.status,
                                    })}
                                  </Badge>
                                  {exp.status === 'PENDING' && (
                                    <>
                                      <Button
                                        type="button"
                                        variant="primary"
                                        size="xs"
                                        disabled={isMutating}
                                        onClick={() => approveExpense(exp.id)}
                                      >
                                        {t('common:actions.approve', { defaultValue: 'Approve' })}
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        disabled={isMutating}
                                        onClick={() => rejectExpense(exp.id)}
                                      >
                                        {t('common:actions.reject', { defaultValue: 'Reject' })}
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </section>
                  </Reveal>
                )}

                <Reveal delay={1}>
                  <TaskDetailsSection
                    booking={booking}
                    onUpdateNotes={handleUpdateNotes}
                  />
                </Reveal>

                <Reveal delay={2}>
                  <LatestUpdatesSection
                    updates={booking.updates}
                    isCheckingUpdates={isCheckingUpdates}
                    lastCheckedLabel={lastCheckedLabel}
                    updateFeedback={updateFeedback}
                    onCheckForUpdates={handleCheckForUpdates}
                  />
                </Reveal>
              </div>

              {/* Secondary End Sidebar */}
              <Reveal delay={1} className="lg:sticky lg:top-24">
                <BookingSidebarSection
                  booking={booking}
                  copiedReference={copiedReference}
                  onCopyReference={handleCopyReference}
                  onViewAssistantProfile={() => setIsAssistantModalOpen(true)}
                  onOpenChat={booking?.id ? () => setIsChatOpen(true) : undefined}
                  onOpenSupport={() => navigate(ROUTES.CUSTOMER_PROFILE_SUPPORT)}
                />
              </Reveal>
            </div>
          </>
        )}
      </main>

      {/* Page-local Modals */}
      {booking && (
        <>
          <AssistantProfileModal
            isOpen={isAssistantModalOpen}
            onClose={() => setIsAssistantModalOpen(false)}
            assistant={booking.assistant}
          />

          <TaskChatDrawer
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            taskId={booking.id}
            taskCode={booking.reference}
            participantName={booking.assistant?.name}
          />
        </>
      )}
    </div>
  );
}

export default BookingTrackingPage;
