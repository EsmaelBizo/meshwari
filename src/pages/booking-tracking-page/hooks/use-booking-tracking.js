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
import { getPersonDisplayName, getUserInitials } from '../../../components/auth/auth-navigation';
import { centsToUnits, formatDate, formatTime } from '../../../i18n/formatters';
import { INITIAL_BOOKING_DATA } from '../data/booking-tracking-data';

function parseTaskId(bookingId) {
  if (!bookingId) return null;
  const cleaned = String(bookingId).replace(/^MW-/i, '').trim();
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null;
}

function mapTaskToBooking(task, steps = [], expenses = [], lang = 'en') {
  if (!task) return INITIAL_BOOKING_DATA;
  const assistantUser = task.assistant || {};
  const assistantName = getPersonDisplayName(assistantUser, '');

  return {
    ...INITIAL_BOOKING_DATA,
    id: task.id,
    reference: `MW-${task.id}`,
    status: task.status,
    title: task.category?.name || task.description || INITIAL_BOOKING_DATA.title,
    description: task.description || '',
    address: task.address || '',
    preferredStore: task.preferredStore || '',
    scheduledAt: task.scheduledAt
      ? `${formatDate(task.scheduledAt, { language: lang })} · ${formatTime(task.scheduledAt, { language: lang })}`
      : INITIAL_BOOKING_DATA.scheduledAt,
    hours: Number(task.hours || 1),
    hourlyRate: centsToUnits(task.hourlyRate || 0),
    estimatedBudget: centsToUnits(task.estimatedBudget || 0),
    expensesTotal: centsToUnits(task.expensesTotal || 0),
    totalPrice: centsToUnits(task.totalPrice || 0),
    report: task.report || '',
    assistant: {
      id: task.assistantId,
      name: assistantName,
      initials: assistantName ? getUserInitials(assistantName) : '',
      phone: assistantUser.phone || '',
      area: '',
      badge: '',
      bio: '',
      specialties: [],
      languages: [],
      rating: null,
      responseTime: '',
    },
    steps,
    expenses,
    updates: steps.map((s) => ({
      id: `step-${s.id}`,
      title: s.title,
      description: s.isDone ? 'Completed' : 'Pending',
      timestamp: s.updatedAt ? formatTime(s.updatedAt, { language: lang }) : '',
    })),
  };
}

/**
 * BookingTrackingPage state hook connected to GET /tasks, GET /tasks/:id,
 * GET /tasks/:id/steps, GET /tasks/:id/expenses, expense approve/reject,
 * approve-completion, and cancel endpoints.
 */
export function useBookingTracking(initialBooking = INITIAL_BOOKING_DATA) {
  const { bookingId } = useParams();
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const lang = i18n.resolvedLanguage || i18n.language;

  const explicitTaskId = parseTaskId(bookingId);
  const tasksListQuery = useTasks(
    { page: 1, limit: 10 },
    { enabled: !explicitTaskId }
  );
  const resolvedTaskId =
    explicitTaskId || tasksListQuery.data?.items?.[0]?.id || null;

  const taskDetailQuery = useTaskDetail(resolvedTaskId);
  const stepsQuery = useTaskSteps(resolvedTaskId);
  const expensesQuery = useTaskExpenses(resolvedTaskId);

  const approveExpenseMutation = useApproveTaskExpense(resolvedTaskId);
  const rejectExpenseMutation = useRejectTaskExpense(resolvedTaskId);
  const approveCompletionMutation = useApproveTaskCompletion();
  const cancelTaskMutation = useCancelTask();

  const [hasCheckedUpdates, setHasCheckedUpdates] = useState(false);
  const [feedbackType, setFeedbackType] = useState(null);
  const [copiedReference, setCopiedReference] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [isAssistantModalOpen, setIsAssistantModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const booking = useMemo(() => {
    if (!taskDetailQuery.data) return initialBooking;
    const mapped = mapTaskToBooking(
      taskDetailQuery.data,
      stepsQuery.data || [],
      expensesQuery.data || [],
      lang
    );
    if (customNote) {
      return { ...mapped, notes: customNote, hasCustomNotes: true };
    }
    return mapped;
  }, [
    customNote,
    expensesQuery.data,
    initialBooking,
    lang,
    stepsQuery.data,
    taskDetailQuery.data,
  ]);

  const handleCheckForUpdates = useCallback(async () => {
    if (taskDetailQuery.isFetching) return;
    await Promise.all([
      taskDetailQuery.refetch(),
      stepsQuery.refetch(),
      expensesQuery.refetch(),
    ]);
    setHasCheckedUpdates(true);
    setFeedbackType('up_to_date');
  }, [expensesQuery, stepsQuery, taskDetailQuery]);

  const handleUpdateNotes = useCallback((nextNote) => {
    const trimmed = nextNote.trim();
    if (!trimmed) return;
    setCustomNote(trimmed);
  }, []);

  const handleCopyReference = useCallback(async () => {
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
  }, [booking.reference]);

  const assistantName = booking.assistant?.name || '';
  const lastCheckedLabel = hasCheckedUpdates ? t('bookingTracking.updates.justNow') : null;
  const updateFeedback =
    feedbackType === 'up_to_date'
      ? t('bookingTracking.updates.feedbackUpToDate')
      : null;

  return {
    booking,
    tasksList: tasksListQuery.data?.items || [],
    isLoading: taskDetailQuery.isLoading || tasksListQuery.isLoading,
    isCheckingUpdates: taskDetailQuery.isFetching,
    lastCheckedLabel,
    updateFeedback,
    copiedReference,
    notifications: [],
    unreadCount: 0,
    isAssistantModalOpen,
    isSupportModalOpen,
    setIsAssistantModalOpen,
    setIsSupportModalOpen,
    handleCheckForUpdates,
    handleUpdateNotes,
    handleCopyReference,
    markAllNotificationsRead: () => {},
    approveExpense: (expenseId) => approveExpenseMutation.mutateAsync(expenseId),
    rejectExpense: (expenseId) => rejectExpenseMutation.mutateAsync(expenseId),
    approveCompletion: () =>
      resolvedTaskId
        ? approveCompletionMutation.mutateAsync(resolvedTaskId)
        : Promise.resolve(),
    cancelBooking: (reason) =>
      resolvedTaskId
        ? cancelTaskMutation.mutateAsync({ taskId: resolvedTaskId, reason })
        : Promise.resolve(),
    assistantName,
  };
}
