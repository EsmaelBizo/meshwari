import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, CreditCard, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getPersonDisplayName, getUserInitials } from '../../components/auth/auth-navigation';
import Button from '../../components/ui/button';
import {
  buildBookingPaymentRoute,
  buildBookingTrackingRoute,
  buildPaymentCompleteRoute,
} from '../../constants/route-name';
import { TASK_STATUS } from '../../constants/task-status';
import { useNotificationsList } from '../../hooks/notifications/use-notifications-api';
import { useAssistantReviews } from '../../hooks/reviews/use-reviews';
import { useTasks } from '../../hooks/tasks/use-tasks';
import { useMyProfile } from '../../hooks/users/use-my-profile';
import { useScrollProgress } from '../../hooks/use-scroll-progress';
import { useAuthStore } from '../../store/auth-store';
import {
  clearTaskPaymentPending,
  findPaymentRejectionNotification,
  resolveTaskPaymentState,
  usePendingPayments,
} from '../../utils/pending-payments';
import {
  markTaskAsReviewed,
  useReviewedTaskIds,
} from '../../utils/reviewed-tasks';
import CustomerFooter from './sections/customer-footer/customer-footer';
import CustomerHeader from './sections/customer-header/customer-header';
import ServiceSearchHeroSection from './sections/service-search-hero-section/service-search-hero-section';

export function CustomerDashboardPage({
  showHeader = true,
  showFooter = true,
  onBrowseServices,
  onOpenRoute,
} = {}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const { isScrolled } = useScrollProgress(12);
  const user = useAuthStore((state) => state.user);
  const profileQuery = useMyProfile({ enabled: showHeader });
  const tasksQuery = useTasks({ page: 1, limit: 10 });
  const reviewedTaskIds = useReviewedTaskIds();
  const pendingPayments = usePendingPayments();
  const hasAnyPendingPayment = Object.keys(pendingPayments).length > 0;
  const notificationsQuery = useNotificationsList(
    { page: 1, limit: 20 },
    { enabled: hasAnyPendingPayment }
  );

  useEffect(() => {
    const items = tasksQuery.data?.items || [];
    if (items.length === 0) return;
    const notifications = notificationsQuery.data?.items || [];
    items.forEach((item) => {
      const localEntry = pendingPayments[String(item.id)];
      if (!localEntry) return;
      if (String(item.status || '').toUpperCase() !== TASK_STATUS.AWAITING_PAYMENT) {
        clearTaskPaymentPending(item.id);
        return;
      }
      if (
        findPaymentRejectionNotification(
          notifications,
          item.id,
          localEntry.submittedAtIso
        )
      ) {
        clearTaskPaymentPending(item.id);
      }
    });
  }, [notificationsQuery.data?.items, pendingPayments, tasksQuery.data?.items]);

  const completedCandidate = useMemo(() => {
    const items = tasksQuery.data?.items || [];
    return (
      items.find(
        (item) =>
          item.status === TASK_STATUS.COMPLETED &&
          !item.review &&
          !reviewedTaskIds.has(Number(item.id))
      ) || null
    );
  }, [reviewedTaskIds, tasksQuery.data]);

  const candidateReviewsQuery = useAssistantReviews(
    completedCandidate?.assistantId,
    { page: 1, limit: 50 },
    { enabled: Boolean(completedCandidate?.assistantId) }
  );

  const isCandidateAlreadyReviewedOnServer = useMemo(() => {
    if (!completedCandidate) return false;
    const reviews = candidateReviewsQuery.data?.items || [];
    return reviews.some(
      (review) => Number(review.taskId) === Number(completedCandidate.id)
    );
  }, [candidateReviewsQuery.data, completedCandidate]);

  useEffect(() => {
    if (completedCandidate && isCandidateAlreadyReviewedOnServer) {
      markTaskAsReviewed(completedCandidate.id);
    }
  }, [completedCandidate, isCandidateAlreadyReviewedOnServer]);

  const pendingAction = useMemo(() => {
    const items = tasksQuery.data?.items || [];
    if (
      completedCandidate &&
      !candidateReviewsQuery.isLoading &&
      !isCandidateAlreadyReviewedOnServer
    ) {
      return {
        kind: 'rate',
        task: completedCandidate,
        route: buildPaymentCompleteRoute(`MW-${completedCandidate.id}`),
      };
    }
    const awaitingPayment = items.find(
      (item) => item.status === TASK_STATUS.AWAITING_PAYMENT
    );
    if (awaitingPayment) {
      const paymentState = resolveTaskPaymentState(awaitingPayment, pendingPayments);
      if (paymentState.isPendingApproval) {
        return {
          kind: 'paymentPending',
          task: awaitingPayment,
          route: buildBookingTrackingRoute(`MW-${awaitingPayment.id}`),
        };
      }
      return {
        kind: 'pay',
        task: awaitingPayment,
        route: buildBookingPaymentRoute(`MW-${awaitingPayment.id}`),
      };
    }
    const pendingReview = items.find(
      (item) => item.status === TASK_STATUS.PENDING_CLIENT_REVIEW
    );
    if (pendingReview) {
      return {
        kind: 'approve',
        task: pendingReview,
        route: buildBookingTrackingRoute(`MW-${pendingReview.id}`),
      };
    }
    return null;
  }, [
    candidateReviewsQuery.isLoading,
    completedCandidate,
    isCandidateAlreadyReviewedOnServer,
    pendingPayments,
    tasksQuery.data,
  ]);

  const resolvedProfile = useMemo(() => {
    const source = profileQuery.data || user || {};
    const name = getPersonDisplayName(source, t('common:roles.client', { defaultValue: 'Customer' }));
    return {
      name,
      initials: getUserInitials(name),
      email: source.phone || '',
    };
  }, [profileQuery.data, t, user]);

  const [activeNavId, setActiveNavId] = useState('home');
  const [query, setQuery] = useState('');

  const handleClearQuery = () => {
    setQuery('');
  };

  const handleBrowseServices = () => {
    onBrowseServices?.(query.trim());
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showHeader && (
        <CustomerHeader
          profile={resolvedProfile}
          notifications={[]}
          activeNavId={activeNavId}
          isScrolled={isScrolled}
          onSelectNav={setActiveNavId}
          onMarkAllNotificationsRead={() => {}}
          onMarkNotificationRead={() => {}}
        />
      )}

      <main className="flex-1">
        {pendingAction && onOpenRoute && (
          <div className="msw-container pt-4 sm:pt-5">
            <div
              className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                pendingAction.kind === 'paymentPending'
                  ? 'border-[var(--color-warning-border)] bg-[var(--color-warning-bg)]'
                  : 'border-[var(--color-primary-border)]/35 bg-[var(--color-primary-soft)]/70'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)] shadow-[var(--shadow-xs)] ${
                    pendingAction.kind === 'paymentPending'
                      ? 'text-[var(--color-warning)]'
                      : 'text-[var(--color-primary-text)]'
                  }`}
                >
                  {pendingAction.kind === 'rate' ? (
                    <Star
                      className="h-5 w-5 fill-[#F5B400] text-[#F5B400]"
                      aria-hidden="true"
                    />
                  ) : pendingAction.kind === 'paymentPending' ? (
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  ) : pendingAction.kind === 'pay' ? (
                    <CreditCard className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {t(`customerDashboard.actionBanner.${pendingAction.kind}Title`, {
                      ref: `MW-${pendingAction.task.id}`,
                    })}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                    {t(`customerDashboard.actionBanner.${pendingAction.kind}Subtitle`, {
                      assistant: getPersonDisplayName(
                        pendingAction.task.assistant,
                        t('common:roles.assistant')
                      ),
                    })}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant={pendingAction.kind === 'paymentPending' ? 'outline' : 'primary'}
                size="sm"
                onClick={() => onOpenRoute(pendingAction.route)}
                className="w-full shrink-0 sm:w-auto"
              >
                {t(`customerDashboard.actionBanner.${pendingAction.kind}Cta`)}
              </Button>
            </div>
          </div>
        )}

        <ServiceSearchHeroSection
          query={query}
          onQueryChange={setQuery}
          onClearQuery={handleClearQuery}
          onSubmitSearch={handleBrowseServices}
        />
      </main>

      {showFooter && <CustomerFooter />}
    </div>
  );
}

export default CustomerDashboardPage;
