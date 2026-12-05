import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import {
  useApproveTaskCompletion,
  useApproveTaskExpense,
  useCancelTask,
  useRejectTaskExpense,
  useTaskDetail,
  useTaskExpenses,
  useTasks,
  useTaskSteps,
} from '../../../hooks/tasks/use-tasks';
import { useNotificationsList } from '../../../hooks/notifications/use-notifications-api';
import { useAssistantReviews } from '../../../hooks/reviews/use-reviews';
import { getPersonDisplayName, getUserInitials } from '../../../components/auth/auth-navigation';
import { centsToUnits, formatDate, formatTime } from '../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../services/api/error-handler';
import { getTaskStatusTranslationKey, TASK_STATUS } from '../../../constants/task-status';
import {
  clearTaskPaymentPending,
  findPaymentRejectionNotification,
  resolveTaskPaymentState,
  usePendingPayments,
} from '../../../utils/pending-payments';
import {
  markTaskAsReviewed,
  useReviewedTaskIds,
} from '../../../utils/reviewed-tasks';

const TERMINAL_STATUSES = new Set([
  TASK_STATUS.COMPLETED,
  TASK_STATUS.CANCELLED,
  TASK_STATUS.REJECTED,
]);

function parseTaskId(bookingId) {
  if (!bookingId) return null;
  const cleaned = String(bookingId).replace(/^MW-/i, '').trim();
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null;
}

const STATUS_STEP_MAP = {
  [TASK_STATUS.PENDING]: 1,
  [TASK_STATUS.ACCEPTED]: 1,
  [TASK_STATUS.ON_THE_WAY]: 2,
  [TASK_STATUS.IN_PROGRESS]: 3,
  [TASK_STATUS.PENDING_CLIENT_REVIEW]: 4,
  [TASK_STATUS.AWAITING_PAYMENT]: 4,
  [TASK_STATUS.COMPLETED]: 4,
  [TASK_STATUS.REJECTED]: 1,
  [TASK_STATUS.CANCELLED]: 1,
};

function mapTaskToBooking(task, steps = [], expenses = [], lang = 'en', t) {
  if (!task) return null;
  const assistantUser = task.assistant || {};
  const assistantProfile = assistantUser.assistantProfile || {};
  const assistantName = getPersonDisplayName(assistantUser, '');

  const scheduledDate = task.scheduledAt || task.createdAt || new Date().toISOString();
  const preferredTime = task.scheduledAt
    ? formatTime(task.scheduledAt, { language: lang })
    : '—';
  const hours = Number(task.hours || 1);
  const taskHourlyRateCents = Number(task.hourlyRate);
  const categoryHourlyRateCents = Number(task.category?.hourlyRate);
  const hourlyRateCents =
    Number.isFinite(taskHourlyRateCents) && taskHourlyRateCents > 0
      ? taskHourlyRateCents
      : Number.isFinite(categoryHourlyRateCents) && categoryHourlyRateCents > 0
        ? categoryHourlyRateCents
        : 0;
  const serviceFeeUnits = centsToUnits(hourlyRateCents * hours);
  const purchaseBudgetUnits = centsToUnits(task.estimatedBudget || 0);
  const expensesTotalUnits = centsToUnits(task.expensesTotal || 0);
  const reportedTotalCents = Number(task.totalPrice);
  const totalPriceUnits = centsToUnits(
    Number.isFinite(reportedTotalCents) && reportedTotalCents > 0
      ? reportedTotalCents
      : hourlyRateCents * hours + Number(task.expensesTotal || 0)
  );

  const ratingCount = Number(assistantProfile.ratingCount ?? 0);
  const assistantRating =
    ratingCount > 0 && Number.isFinite(Number(assistantProfile.ratingAvg))
      ? Number(assistantProfile.ratingAvg)
      : null;

  const descriptionLines = String(task.description || '')
    .split('\n')
    .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);

  const currentStep = STATUS_STEP_MAP[task.status] || 1;
  const statusHeadline = t(
    `common:status.${getTaskStatusTranslationKey(task.status, 'pending')}`,
    {
      defaultValue: String(task.status || '').replaceAll('_', ' '),
    }
  );

  const statusSubtextMap = {
    PENDING: t('bookingTracking.liveStatus.pending', {
      defaultValue: 'Waiting for your assistant to review and accept this request.',
    }),
    ACCEPTED: t('bookingTracking.liveStatus.accepted', {
      defaultValue: 'Your assistant accepted this request and will head out soon.',
    }),
    ON_THE_WAY: t('bookingTracking.liveStatus.onTheWay', {
      defaultValue: 'Your assistant is on the way.',
    }),
    IN_PROGRESS: t('bookingTracking.liveStatus.inProgress', {
      defaultValue: 'Your assistant is actively working on this task.',
    }),
    PENDING_CLIENT_REVIEW: t('bookingTracking.liveStatus.pendingReview', {
      defaultValue: 'Task marked complete. Review any logged expenses and approve completion.',
    }),
    AWAITING_PAYMENT: t('bookingTracking.liveStatus.awaitingPayment', {
      defaultValue: 'Completion approved! Please submit your Sham Cash transfer proof.',
    }),
    COMPLETED: t('bookingTracking.liveStatus.completed', {
      defaultValue: 'This booking and payment are verified and complete.',
    }),
    CANCELLED: t('bookingTracking.liveStatus.cancelled', {
      defaultValue: 'This booking was cancelled.',
    }),
    REJECTED: t('bookingTracking.liveStatus.rejected', {
      defaultValue: 'This request was declined by the assistant.',
    }),
  };

  return {
    id: task.id,
    reference: `MW-${task.id}`,
    status: task.status,
    serviceCategory: task.category?.name || '',
    title: task.category?.name || task.description || t('common:taskFallbackTitle', { id: task.id }),
    description: task.description || '',
    createdAt: task.createdAt || scheduledDate,
    currentStep,
    totalSteps: 4,
    statusHeadline,
    statusSubtext: statusSubtextMap[task.status] || '',
    statusTimestamp: task.updatedAt
      ? `${formatDate(task.updatedAt, { language: lang })} · ${formatTime(task.updatedAt, { language: lang })}`
      : '',
    nextStepTitle: t('bookingTracking.progress.nextStepTitle', {
      defaultValue: 'What happens next?',
    }),
    nextStepDescription: statusSubtextMap[task.status] || '',
    schedule: {
      date: scheduledDate,
      preferredTime,
      duration: `${hours} ${hours === 1 ? t('common:units.hour', { defaultValue: 'hour' }) : t('common:units.hours', { defaultValue: 'hours' })}`,
      durationNote: t('bookingTracking.details.cards.duration.subtext', {
        defaultValue: 'Planned duration',
      }),
    },
    location: {
      deliveryAddress: task.address || '—',
      deliveryNote: t('bookingTracking.details.cards.address.subtext', {
        defaultValue: 'Destination / delivery address',
      }),
      storePreference: task.preferredStore || task.pickupAddress || '—',
      storeNote: task.pickupAddress
        ? t('createRequest.taskDetails.pickupAddress', { defaultValue: 'Pickup address' })
        : t('bookingTracking.details.cards.store.subtext', {
            defaultValue: 'Preferred store / place',
          }),
    },
    shoppingList: descriptionLines.map((line, index) => ({
      id: `line-${index}`,
      name: line,
      quantity: 1,
    })),
    notes: task.description || '',
    hasCustomNotes: true,
    pricing: {
      currency: '$',
      agreedServiceFee: serviceFeeUnits,
      purchaseBudgetEstimate: purchaseBudgetUnits,
      expensesTotal: expensesTotalUnits,
      totalPrice: totalPriceUnits,
      separationTitle: t('bookingTracking.sidebar.summary.separationTitle', {
        defaultValue: 'Keep the amounts separate',
      }),
      separationNote: t('bookingTracking.sidebar.summary.separationNote', {
        defaultValue:
          'Your budget is a guide for item purchases; actual approved expenses are added at completion.',
      }),
    },
    report: task.report || '',
    assistant: {
      id: task.assistantId,
      name: assistantName || t('common:roles.assistant', { defaultValue: 'Assistant' }),
      initials: assistantName ? getUserInitials(assistantName) : 'A',
      phone: assistantUser.phone || '',
      area: assistantProfile.workArea || assistantProfile.city || '',
      badge: t('bookingTracking.sidebar.assistant.verifiedBadge', {
        defaultValue: 'Verified assistant',
      }),
      bio: assistantProfile.bio || '',
      specialties: [],
      languages: [],
      rating: assistantRating,
      completedTasks: Number(assistantProfile.completedTasksCount ?? 0) || 0,
      verified: Boolean(assistantProfile.isVerified),
    },
    steps,
    expenses,
    review: task.review || null,
    hasReview: Boolean(task.review),
    updates: steps.map((s) => ({
      id: `step-${s.id}`,
      title: s.title,
      description: s.isDone
        ? t('common:status.completed', { defaultValue: 'Completed' })
        : t('common:status.pending', { defaultValue: 'Pending' }),
      timestamp: s.updatedAt ? formatTime(s.updatedAt, { language: lang }) : '',
      tone: s.isDone ? 'lime' : 'teal',
    })),
  };
}

/**
 * BookingTrackingPage state hook connected to GET /tasks, GET /tasks/:id,
 * GET /tasks/:id/steps, GET /tasks/:id/expenses, expense approve/reject,
 * approve-completion, and cancel endpoints.
 */
export function useBookingTracking(initialBooking = null) {
  const { bookingId } = useParams();
  const { t, i18n } = useTranslation(['dashboard', 'common', 'services']);
  const lang = i18n.resolvedLanguage || i18n.language;

  const explicitTaskId = parseTaskId(bookingId);
  const tasksListQuery = useTasks({ page: 1, limit: 20 });
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const reviewedTaskIds = useReviewedTaskIds();
  const pendingPayments = usePendingPayments();

  const defaultTaskId = useMemo(() => {
    const items = tasksListQuery.data?.items || [];
    if (items.length === 0) return null;
    const firstActive = items.find(
      (item) => !TERMINAL_STATUSES.has(String(item.status || '').toUpperCase())
    );
    if (firstActive) return firstActive.id;
    const firstUnreviewedCompleted = items.find(
      (item) =>
        String(item.status || '').toUpperCase() === TASK_STATUS.COMPLETED &&
        !item.review &&
        !reviewedTaskIds.has(Number(item.id))
    );
    return firstUnreviewedCompleted?.id || items[0].id;
  }, [reviewedTaskIds, tasksListQuery.data]);

  const resolvedTaskId = explicitTaskId || selectedTaskId || defaultTaskId;

  const taskDetailQuery = useTaskDetail(resolvedTaskId);
  const stepsQuery = useTaskSteps(resolvedTaskId);
  const expensesQuery = useTaskExpenses(resolvedTaskId);
  const hasPendingPaymentEntry = Boolean(
    resolvedTaskId && pendingPayments[String(resolvedTaskId)]
  );
  const notificationsQuery = useNotificationsList(
    { page: 1, limit: 20 },
    { enabled: Boolean(resolvedTaskId) && hasPendingPaymentEntry }
  );
  const assistantId = taskDetailQuery.data?.assistantId;
  const assistantReviewsQuery = useAssistantReviews(
    assistantId,
    { page: 1, limit: 50 },
    {
      enabled:
        Boolean(assistantId) &&
        String(taskDetailQuery.data?.status || '').toUpperCase() ===
          TASK_STATUS.COMPLETED &&
        !taskDetailQuery.data?.review &&
        !reviewedTaskIds.has(Number(resolvedTaskId)),
    }
  );

  const approveExpenseMutation = useApproveTaskExpense(resolvedTaskId);
  const rejectExpenseMutation = useRejectTaskExpense(resolvedTaskId);
  const approveCompletionMutation = useApproveTaskCompletion();
  const cancelTaskMutation = useCancelTask();

  const [hasCheckedUpdates, setHasCheckedUpdates] = useState(false);
  const [feedbackType, setFeedbackType] = useState(null);
  const [copiedReference, setCopiedReference] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [actionError, setActionError] = useState('');
  const [isAssistantModalOpen, setIsAssistantModalOpen] = useState(false);

  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const serverReviewForTask = useMemo(() => {
    if (!resolvedTaskId) return null;
    if (taskDetailQuery.data?.review) return taskDetailQuery.data.review;
    const items = assistantReviewsQuery.data?.items || [];
    return items.find((item) => Number(item.taskId) === Number(resolvedTaskId)) || null;
  }, [assistantReviewsQuery.data, resolvedTaskId, taskDetailQuery.data?.review]);

  useEffect(() => {
    if (serverReviewForTask && resolvedTaskId) {
      markTaskAsReviewed(resolvedTaskId);
    }
  }, [resolvedTaskId, serverReviewForTask]);

  useEffect(() => {
    const task = taskDetailQuery.data;
    if (!resolvedTaskId || !task) return;
    if (String(task.status || '').toUpperCase() !== TASK_STATUS.AWAITING_PAYMENT) {
      clearTaskPaymentPending(resolvedTaskId);
      return;
    }
    const localEntry = pendingPayments[String(resolvedTaskId)];
    if (
      localEntry &&
      findPaymentRejectionNotification(
        notificationsQuery.data?.items,
        resolvedTaskId,
        localEntry.submittedAtIso
      )
    ) {
      clearTaskPaymentPending(resolvedTaskId);
    }
  }, [
    notificationsQuery.data?.items,
    pendingPayments,
    resolvedTaskId,
    taskDetailQuery.data,
  ]);

  const paymentState = useMemo(
    () => resolveTaskPaymentState(taskDetailQuery.data, pendingPayments),
    [pendingPayments, taskDetailQuery.data]
  );

  useEffect(() => {
    if (resolvedTaskId && paymentState.isRejected) {
      clearTaskPaymentPending(resolvedTaskId);
    }
  }, [paymentState.isRejected, resolvedTaskId]);

  const booking = useMemo(() => {
    if (taskDetailQuery.data) {
      const mapped = mapTaskToBooking(
        taskDetailQuery.data,
        stepsQuery.data || [],
        expensesQuery.data || [],
        lang,
        t
      );
      if (mapped) {
        const hasReview = Boolean(
          serverReviewForTask || reviewedTaskIds.has(Number(mapped.id))
        );
        const isAwaitingApproval =
          mapped.status === TASK_STATUS.AWAITING_PAYMENT &&
          paymentState.isPendingApproval;
        return {
          ...mapped,
          ...(isAwaitingApproval
            ? {
                statusHeadline: t(
                  'bookingTracking.liveStatus.awaitingApprovalHeadline'
                ),
                statusSubtext: t(
                  'bookingTracking.liveStatus.awaitingPaymentApproval'
                ),
                nextStepDescription: t(
                  'bookingTracking.liveStatus.awaitingPaymentApprovalNext'
                ),
              }
            : {}),
          isPaymentPendingApproval: isAwaitingApproval,
          isPaymentRejected: paymentState.isRejected,
          paymentRejectionReason: paymentState.rejectionReason,
          pendingPayment: paymentState.payment,
          review: serverReviewForTask || mapped.review,
          hasReview,
          ...(customNote ? { notes: customNote, hasCustomNotes: true } : {}),
        };
      }
      return mapped;
    }
    return initialBooking || null;
  }, [
    customNote,
    expensesQuery.data,
    initialBooking,
    lang,
    paymentState,
    reviewedTaskIds,
    serverReviewForTask,
    stepsQuery.data,
    t,
    taskDetailQuery.data,
  ]);

  const handleCheckForUpdates = useCallback(async () => {
    if (!resolvedTaskId || taskDetailQuery.isFetching) return;
    await Promise.all([
      taskDetailQuery.refetch(),
      stepsQuery.refetch(),
      expensesQuery.refetch(),
    ]);
    setHasCheckedUpdates(true);
    setFeedbackType('up_to_date');
  }, [expensesQuery, resolvedTaskId, stepsQuery, taskDetailQuery]);

  const handleUpdateNotes = useCallback((nextNote) => {
    const trimmed = nextNote.trim();
    if (!trimmed) return;
    setCustomNote(trimmed);
  }, []);

  const handleCopyReference = useCallback(async () => {
    if (!booking?.reference) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(booking.reference);
      }
    } finally {
      setCopiedReference(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedReference(false);
      }, 2000);
    }
  }, [booking?.reference]);

  const runMutation = useCallback(
    async (fn) => {
      setActionError('');
      try {
        await fn();
      } catch (err) {
        setActionError(getLocalizedApiErrorMessage(err, t));
      }
    },
    [t]
  );

  const lastCheckedLabel = hasCheckedUpdates ? t('bookingTracking.updates.justNow') : null;
  const updateFeedback =
    feedbackType === 'up_to_date'
      ? t('bookingTracking.updates.feedbackUpToDate')
      : null;

  const isLoading =
    !initialBooking &&
    (tasksListQuery.isLoading || (Boolean(resolvedTaskId) && taskDetailQuery.isLoading));
  const error = !initialBooking ? tasksListQuery.error || taskDetailQuery.error : null;

  return {
    booking,
    resolvedTaskId,
    setSelectedTaskId,
    tasksList: tasksListQuery.data?.items || [],
    isLoading,
    error,
    actionError,
    isMutating:
      approveExpenseMutation.isPending ||
      rejectExpenseMutation.isPending ||
      approveCompletionMutation.isPending ||
      cancelTaskMutation.isPending,
    refetch: () => {
      tasksListQuery.refetch();
      if (resolvedTaskId) taskDetailQuery.refetch();
    },
    isCheckingUpdates: taskDetailQuery.isFetching,
    lastCheckedLabel,
    updateFeedback,
    copiedReference,
    isAssistantModalOpen,
    setIsAssistantModalOpen,
    handleCheckForUpdates,
    handleUpdateNotes,
    handleCopyReference,
    approveExpense: (expenseId) =>
      runMutation(() => approveExpenseMutation.mutateAsync(expenseId)),
    rejectExpense: (expenseId) =>
      runMutation(() => rejectExpenseMutation.mutateAsync(expenseId)),
    approveCompletion: () =>
      resolvedTaskId
        ? runMutation(() => approveCompletionMutation.mutateAsync(resolvedTaskId))
        : Promise.resolve(),
    cancelBooking: (reason) =>
      resolvedTaskId
        ? runMutation(() =>
            cancelTaskMutation.mutateAsync({ taskId: resolvedTaskId, reason })
          )
        : Promise.resolve(),
    assistantName: booking?.assistant?.name || '',
  };
}
