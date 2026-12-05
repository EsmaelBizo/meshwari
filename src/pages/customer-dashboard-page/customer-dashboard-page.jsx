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
import { useBrowseAssistants } from '../../hooks/assistants/use-assistants';
import { useNotificationsList } from '../../hooks/notifications/use-notifications-api';
import { useAssistantReviews } from '../../hooks/reviews/use-reviews';
import { useTasks } from '../../hooks/tasks/use-tasks';
import { useMyProfile } from '../../hooks/users/use-my-profile';
import { useScrollProgress } from '../../hooks/use-scroll-progress';
import { centsToUnits } from '../../i18n/formatters';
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
import {
  DURATION_OPTIONS,
  ERRAND_PRESETS,
} from './data/customer-dashboard-data';
import CustomerFooter from './sections/customer-footer/customer-footer';
import CustomerHeader from './sections/customer-header/customer-header';
import ErrandHeroSection from './sections/errand-hero-section/errand-hero-section';
import ErrandPlannerSection from './sections/errand-planner-section/errand-planner-section';

function mapDashboardAssistant(item, fallbackName = '') {
  const user = item?.user || item || {};
  const rawName =
    (typeof item?.fullName === 'string' && item.fullName.trim()) ||
    (typeof user?.fullName === 'string' && user.fullName.trim()) ||
    [user.firstName || item?.firstName, user.lastName || item?.lastName]
      .filter((part) => typeof part === 'string' && part.trim())
      .join(' ') ||
    item?.name ||
    '';
  const name = rawName || fallbackName;
  const services = Array.isArray(item?.services) ? item.services : [];
  const serviceRate = services.find((service) => Number.isFinite(Number(service?.hourlyRate)))
    ?.hourlyRate;
  const hourlyCents = Number.isFinite(Number(item?.hourlyRate))
    ? Number(item.hourlyRate)
    : Number(serviceRate);
  const ratingCount = Number(item?.ratingCount ?? 0);
  const ratingRaw = item?.ratingAvg ?? item?.averageRating ?? item?.rating;
  const rating =
    ratingCount > 0 && Number.isFinite(Number(ratingRaw)) ? Number(ratingRaw) : null;
  const initials = name
    ? name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase()
    : 'A';
  const specialty = services
    .map((s) => s?.category?.name || s?.name || '')
    .filter(Boolean)
    .join(' · ');

  return {
    id: String(item.userId ?? item.id),
    name,
    initials: initials || 'A',
    rating,
    completedTasks: Number(item.tasksDone ?? item.completedTasksCount ?? item.completedJobs ?? 0) || 0,
    hourlyRate: Number.isFinite(hourlyCents) ? centsToUnits(hourlyCents) : null,
    area: item.workArea || item.city || '',
    specialty: specialty || item.workArea || item.city || '',
    isAvailable: Boolean(item.isAvailable),
    bio: item.bio || '',
  };
}

export function CustomerDashboardPage({
  showHeader = true,
  showFooter = true,
  onContinueToRequest,
  onOpenRoute,
} = {}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const { isScrolled } = useScrollProgress(12);
  const user = useAuthStore((state) => state.user);
  const profileQuery = useMyProfile({ enabled: showHeader });
  const assistantsQuery = useBrowseAssistants({ availableOnly: true, limit: 10 });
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

  const assistants = useMemo(() => {
    const liveItems = assistantsQuery.data?.items || [];
    const fallbackName = t('common:roles.assistant');
    return liveItems.map((item) => mapDashboardAssistant(item, fallbackName));
  }, [assistantsQuery.data, t]);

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
  const [selectedPresetId, setSelectedPresetId] = useState(null);
  const [selectedHours, setSelectedHours] = useState(2);
  const [assistantIndex, setAssistantIndex] = useState(0);
  const [hasValidationError, setHasValidationError] = useState(false);

  const safeIndex = assistants.length > 0 ? assistantIndex % assistants.length : 0;
  const currentAssistant = assistants[safeIndex] || null;

  const validationError = hasValidationError
    ? t('customerDashboard.hero.validationError')
    : '';

  const handleQueryChange = (value) => {
    setQuery(value);
    if (hasValidationError && value.trim().length > 0) {
      setHasValidationError(false);
    }
    if (selectedPresetId) {
      const matched = ERRAND_PRESETS.find((item) => {
        const localizedPrompt = t(`customerDashboard.hero.presets.${item.id}.prompt`, {
          defaultValue: item.prompt,
        });
        return localizedPrompt === value || item.prompt === value;
      });
      if (!matched) {
        setSelectedPresetId(null);
      }
    }
  };

  const handleClearQuery = () => {
    setQuery('');
    setSelectedPresetId(null);
    setHasValidationError(false);
  };

  const handleSelectPreset = (preset) => {
    setSelectedPresetId(preset.id);
    setQuery(
      t(`customerDashboard.hero.presets.${preset.id}.prompt`, {
        defaultValue: preset.prompt,
      })
    );
    setSelectedHours(preset.recommendedHours);
    setHasValidationError(false);
  };

  const handleOpenDraftPreview = () => {
    if (!query.trim()) {
      setHasValidationError(true);
      return;
    }
    setHasValidationError(false);
    onContinueToRequest?.({
      query,
      presetId: selectedPresetId,
      durationHours: selectedHours,
      assistantId: currentAssistant?.id,
    });
  };

  const handleSelectPreviousAssistant = () => {
    if (assistants.length === 0) return;
    setAssistantIndex(
      (prev) => (prev - 1 + assistants.length) % assistants.length
    );
  };

  const handleSelectNextAssistant = () => {
    if (assistants.length === 0) return;
    setAssistantIndex((prev) => (prev + 1) % assistants.length);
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
                    <Star className="h-5 w-5" aria-hidden="true" />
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

        <ErrandHeroSection
          query={query}
          selectedPresetId={selectedPresetId}
          presets={ERRAND_PRESETS}
          validationError={validationError}
          onQueryChange={handleQueryChange}
          onClearQuery={handleClearQuery}
          onSelectPreset={handleSelectPreset}
          onSubmitSearch={handleOpenDraftPreview}
        />

        <ErrandPlannerSection
          durationOptions={DURATION_OPTIONS}
          selectedHours={selectedHours}
          assistant={currentAssistant}
          isLoadingAssistants={assistantsQuery.isLoading}
          assistantIndex={safeIndex}
          totalAssistants={assistants.length}
          onSelectHours={setSelectedHours}
          onSelectPreviousAssistant={handleSelectPreviousAssistant}
          onSelectNextAssistant={handleSelectNextAssistant}
          onContinueToRequest={handleOpenDraftPreview}
        />
      </main>

      {showFooter && <CustomerFooter />}
    </div>
  );
}

export default CustomerDashboardPage;
