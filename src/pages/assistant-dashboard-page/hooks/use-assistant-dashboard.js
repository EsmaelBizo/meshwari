import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSetMyAvailabilityStatus } from '../../../hooks/assistants/use-assistants';
import {
  useAcceptTask,
  useRejectTask,
  useTasks,
} from '../../../hooks/tasks/use-tasks';
import { useMyProfile } from '../../../hooks/users/use-my-profile';
import { useMyWallet } from '../../../hooks/wallet/use-wallet';
import { getPersonDisplayName } from '../../../components/auth/auth-navigation';
import { centsToUnits, formatDate, formatTime } from '../../../i18n/formatters';

function mapOfferFromTask(task, lang) {
  const clientName = getPersonDisplayName(task?.client, '');
  const catName = String(task.category?.name || '').toLowerCase();
  const iconType = catName.includes('pickup') || catName.includes('deliver')
    ? 'pickup'
    : 'shopping';

  return {
    id: task.id,
    title: task.category?.name || task.description || `Task #${task.id}`,
    description: task.description || '',
    category: task.category?.name || '',
    iconType,
    clientName,
    address: task.address || '',
    preferredStore: task.preferredStore || '',
    hours: Number(task.hours || 1),
    hourlyRate: centsToUnits(task.hourlyRate || 0),
    estimatedEarnings: centsToUnits(task.totalPrice || (task.hours || 1) * (task.hourlyRate || 0)),
    estimatedBudget: centsToUnits(task.estimatedBudget || 0),
    scheduledAt: task.scheduledAt
      ? `${formatDate(task.scheduledAt, { language: lang })} · ${formatTime(task.scheduledAt, { language: lang })}`
      : '',
    status: task.status,
    raw: task,
  };
}

/**
 * Assistant Dashboard controller connected to:
 * - GET /tasks?status=PENDING (available offers)
 * - GET /tasks?status=IN_PROGRESS, GET /tasks?status=COMPLETED
 * - GET /wallet
 * - GET /users/me & PATCH /assistants/me/availability
 * - PATCH /tasks/:id/accept & PATCH /tasks/:taskId/reject
 */
export function useAssistantDashboard() {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const lang = i18n.resolvedLanguage || i18n.language;

  const profileQuery = useMyProfile();
  const walletQuery = useMyWallet();
  const pendingQuery = useTasks({ status: 'PENDING', page: 1, limit: 20 });
  const inProgressQuery = useTasks({ status: 'IN_PROGRESS', page: 1, limit: 20 });
  const completedQuery = useTasks({ status: 'COMPLETED', page: 1, limit: 20 });

  const availabilityMutation = useSetMyAvailabilityStatus();
  const acceptMutation = useAcceptTask();
  const rejectMutation = useRejectTask();

  const [activeNav, setActiveNav] = useState('dashboard');
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [feedbackState, setFeedbackState] = useState(null);

  const isAvailable =
    profileQuery.data?.assistantProfile?.isAvailable ?? true;

  const offers = useMemo(
    () => (pendingQuery.data?.items || []).map((task) => mapOfferFromTask(task, lang)),
    [pendingQuery.data, lang]
  );

  const filteredOffers = useMemo(() => {
    if (filterCategory === 'all') return offers;
    return offers.filter((offer) => offer.iconType === filterCategory);
  }, [offers, filterCategory]);

  const selectedOffer = useMemo(() => {
    return (
      filteredOffers.find((offer) => offer.id === selectedOfferId) ||
      filteredOffers[0] ||
      null
    );
  }, [filteredOffers, selectedOfferId]);

  function setIsAvailable(nextValue) {
    availabilityMutation.mutate(Boolean(nextValue));
  }

  async function handleAcceptOffer(offerId) {
    const target = offers.find((o) => o.id === offerId);
    if (!target || acceptMutation.isPending) return;
    try {
      await acceptMutation.mutateAsync(offerId);
      setFeedbackState({
        type: 'success',
        offerId: target.id,
        fallbackTitle: target.title,
      });
    } catch {
      // Error surfaced by React Query state if needed
    }
  }

  async function handleDeclineOffer(offerId, reason = 'Not available at this time.') {
    const target = offers.find((o) => o.id === offerId);
    if (!target || rejectMutation.isPending) return;
    try {
      await rejectMutation.mutateAsync({ taskId: offerId, reason });
      setFeedbackState({
        type: 'neutral',
        offerId: target.id,
        fallbackTitle: target.title,
      });
    } catch {
      // Error surfaced by React Query state if needed
    }
  }

  function handleResetDemoOffers() {
    pendingQuery.refetch();
    setFilterCategory('all');
    setFeedbackState(null);
  }

  const feedbackBanner = feedbackState
    ? {
        type: feedbackState.type,
        message:
          feedbackState.type === 'success'
            ? t('assistantDashboard.greeting.acceptedBanner', {
                title: feedbackState.fallbackTitle,
              })
            : t('assistantDashboard.greeting.declinedBanner', {
                title: feedbackState.fallbackTitle,
              }),
      }
    : null;

  const walletBalance = centsToUnits(walletQuery.data?.balance ?? 0);

  return {
    activeNav,
    setActiveNav,
    offers,
    filteredOffers,
    selectedOffer,
    setSelectedOfferId,
    filterCategory,
    setFilterCategory,
    isAvailable,
    setIsAvailable,
    isLoadingOffers: pendingQuery.isLoading,
    notifications: [],
    unreadCount: 0,
    handleMarkAllRead: () => {},
    metrics: {
      newOffersCount: offers.length,
      activeTasksCount: inProgressQuery.data?.total ?? inProgressQuery.data?.items?.length ?? 0,
      totalEarnings: walletBalance,
      pendingPayout: centsToUnits(walletQuery.data?.pendingSettlements ?? 0),
      completedCount: completedQuery.data?.total ?? completedQuery.data?.items?.length ?? 0,
    },
    feedbackBanner,
    dismissFeedback: () => setFeedbackState(null),
    handleAcceptOffer,
    handleDeclineOffer,
    handleResetDemoOffers,
  };
}
