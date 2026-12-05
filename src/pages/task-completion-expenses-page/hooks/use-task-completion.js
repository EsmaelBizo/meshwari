import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  useAddTaskExpense,
  useCompleteTask,
  useOnTheWayTask,
  useStartTask,
  useTaskDetail,
  useTaskExpenses,
  useTasks,
  useTaskSteps,
  useUpdateTaskStep,
  useUploadTaskProofs,
} from '../../../hooks/tasks/use-tasks';
import { getPersonDisplayName } from '../../../components/auth/auth-navigation';
import {
  normalizeTaskStatus,
  TASK_STATUS,
} from '../../../constants/task-status';
import { centsToUnits, formatCurrency, formatDate, formatTime } from '../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../services/api/error-handler';
import {
  NOTES_MAX_LENGTH,
  PROOF_CONSTRAINTS,
  RECEIPT_CONSTRAINTS,
} from '../data/task-completion-data';

const COMPLETION_STATUS_PRIORITY = [
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.ON_THE_WAY,
  TASK_STATUS.ACCEPTED,
  TASK_STATUS.PENDING_CLIENT_REVIEW,
];

/**
 * TaskCompletionExpenses workflow hook connected to:
 * - GET /tasks & GET /tasks/:id
 * - PATCH /tasks/:id/on-the-way & PATCH /tasks/:id/start
 * - GET /tasks/:id/steps & PATCH /tasks/:id/steps/:stepId
 * - GET /tasks/:id/expenses & POST /tasks/:id/expenses (cents)
 * - POST /tasks/:id/proofs (multipart/form-data)
 * - PATCH /tasks/:id/complete
 */
export function useTaskCompletion() {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const location = useLocation();
  const requestedTaskId = location.state?.taskId
    ? Number(location.state.taskId)
    : null;

  const tasksQuery = useTasks({ page: 1, limit: 20 });

  const selectedFromList = useMemo(() => {
    const items = tasksQuery.data?.items || [];
    if (requestedTaskId) {
      const explicit = items.find((item) => Number(item.id) === requestedTaskId);
      if (explicit) return explicit;
    }
    for (const status of COMPLETION_STATUS_PRIORITY) {
      const found = items.find((item) => item.status === status);
      if (found) return found;
    }
    return null;
  }, [requestedTaskId, tasksQuery.data]);

  const taskId = requestedTaskId || selectedFromList?.id || null;
  const taskDetailQuery = useTaskDetail(taskId);

  const selectedTask = taskDetailQuery.data || selectedFromList;

  const stepsQuery = useTaskSteps(taskId);
  const expensesQuery = useTaskExpenses(taskId);
  const onTheWayMutation = useOnTheWayTask();
  const startTaskMutation = useStartTask();
  const updateStepMutation = useUpdateTaskStep(taskId);
  const addExpenseMutation = useAddTaskExpense(taskId);
  const uploadProofsMutation = useUploadTaskProofs(taskId);
  const completeTaskMutation = useCompleteTask(taskId);

  const [proofPhoto, setProofPhoto] = useState(null);
  const [proofErrorKey, setProofErrorKey] = useState('');
  const [notes, setNotes] = useState('');

  // Expense form draft state
  const [expenseDescription, setExpenseDescriptionState] = useState('');
  const [expenseAmount, setExpenseAmountState] = useState('');
  const [pendingReceipt, setPendingReceipt] = useState(null);
  const [expenseErrorKey, setExpenseErrorKey] = useState('');
  const [expenseApiError, setExpenseApiError] = useState('');

  // Submission review & feedback state
  const [submissionErrorState, setSubmissionErrorState] = useState(null);
  const [submittedDate, setSubmittedDate] = useState(null);
  const [submittedTaskSummary, setSubmittedTaskSummary] = useState(null);

  const createdUrlsRef = useRef([]);
  const uploadedProofKeyRef = useRef(null);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((url) => {
        if (typeof url === 'string' && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  const registerObjectUrl = useCallback((file) => {
    const objectUrl = URL.createObjectURL(file);
    createdUrlsRef.current.push(objectUrl);
    return objectUrl;
  }, []);

  const setExpenseDescription = useCallback((value) => {
    setExpenseDescriptionState(value);
    setExpenseErrorKey('');
    setExpenseApiError('');
  }, []);

  const setExpenseAmount = useCallback((value) => {
    setExpenseAmountState(value);
    setExpenseErrorKey('');
    setExpenseApiError('');
  }, []);

  const taskSummary = useMemo(() => {
    const sourceTask = submittedTaskSummary || selectedTask;
    if (!sourceTask) return null;
    const clientName =
      getPersonDisplayName(sourceTask.client, '') || t('common:roles.client');
    const taskHourlyRateCents = Number(sourceTask.hourlyRate);
    const categoryHourlyRateCents = Number(sourceTask.category?.hourlyRate);
    const hourlyRateCents =
      Number.isFinite(taskHourlyRateCents) && taskHourlyRateCents > 0
        ? taskHourlyRateCents
        : Number.isFinite(categoryHourlyRateCents) && categoryHourlyRateCents > 0
          ? categoryHourlyRateCents
          : 0;
    const hours = Number(sourceTask.hours ?? 1);
    const totalPriceCents = Number(sourceTask.totalPrice);
    const estimatedPaymentCents =
      Number.isFinite(totalPriceCents) && totalPriceCents > 0
        ? totalPriceCents
        : hourlyRateCents * hours;
    const canonicalStatus = normalizeTaskStatus(sourceTask.status, TASK_STATUS.IN_PROGRESS);
    return {
      id: sourceTask.id,
      taskCode: `MW-${sourceTask.id}`,
      title:
        sourceTask.category?.name ||
        sourceTask.description ||
        t('common:taskFallbackTitle', { id: sourceTask.id }),
      clientName,
      address: sourceTask.address || '—',
      scheduledDate: sourceTask.scheduledAt
        ? formatDate(sourceTask.scheduledAt, { language })
        : '—',
      hourlyRate: centsToUnits(hourlyRateCents),
      estimatedPayment: centsToUnits(estimatedPaymentCents),
      hours,
      status: canonicalStatus,
    };
  }, [language, selectedTask, submittedTaskSummary, t]);

  const taskStatus = taskSummary?.status || 'none';
  const isSubmitted =
    taskStatus === TASK_STATUS.PENDING_CLIENT_REVIEW ||
    taskStatus === TASK_STATUS.AWAITING_PAYMENT ||
    taskStatus === TASK_STATUS.COMPLETED ||
    Boolean(submittedDate);

  const isReadOnly =
    isSubmitted ||
    taskStatus === TASK_STATUS.CANCELLED ||
    taskStatus === TASK_STATUS.REJECTED;

  const existingProofs = useMemo(() => {
    const list = selectedTask?.proofs ?? selectedTask?.proofImages ?? [];
    return Array.isArray(list) ? list : [];
  }, [selectedTask]);

  const hasProofReady = Boolean(proofPhoto) || existingProofs.length > 0;

  const steps = useMemo(() => {
    const apiSteps = stepsQuery.data || [];
    return apiSteps.map((s) => ({
      id: s.id,
      title: s.title,
      completed: Boolean(s.isDone),
    }));
  }, [stepsQuery.data]);

  const expenses = useMemo(() => {
    const apiExpenses = expensesQuery.data || [];
    return apiExpenses.map((e) => ({
      id: e.id,
      description: e.description,
      amount: centsToUnits(e.amount ?? 0),
      status: e.status,
      receiptName: e.receiptUrl || null,
    }));
  }, [expensesQuery.data]);

  const completedStepsCount = useMemo(
    () => steps.filter((step) => step.completed).length,
    [steps]
  );

  const allStepsCompleted = steps.length === 0 || completedStepsCount === steps.length;

  const totalExpenses = useMemo(
    () => expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [expenses]
  );

  const isReadyToSubmit =
    Boolean(taskId) && !isReadOnly && allStepsCompleted && hasProofReady;

  /**
   * Backend requires IN_PROGRESS before managing steps, uploading proofs, or completing.
   * Automatically advances ACCEPTED -> ON_THE_WAY -> IN_PROGRESS when needed.
   */
  const ensureTaskInProgress = useCallback(async () => {
    if (!taskId) return;
    let currentStatus = normalizeTaskStatus(
      taskDetailQuery.data?.status ?? selectedTask?.status,
      TASK_STATUS.ACCEPTED
    );

    if (currentStatus === TASK_STATUS.ACCEPTED) {
      await onTheWayMutation.mutateAsync(taskId);
      currentStatus = TASK_STATUS.ON_THE_WAY;
    }

    if (currentStatus === TASK_STATUS.ON_THE_WAY) {
      await startTaskMutation.mutateAsync(taskId);
    }
  }, [
    onTheWayMutation,
    selectedTask?.status,
    startTaskMutation,
    taskDetailQuery.data?.status,
    taskId,
  ]);

  const toggleStep = useCallback(
    async (stepId) => {
      if (isReadOnly || !taskId) return;
      const target = steps.find((s) => s.id === stepId);
      if (!target) return;
      setSubmissionErrorState(null);
      try {
        await ensureTaskInProgress();
        await updateStepMutation.mutateAsync({ stepId, isDone: !target.completed });
      } catch (err) {
        setSubmissionErrorState({
          message: getLocalizedApiErrorMessage(err, t),
        });
      }
    },
    [ensureTaskInProgress, isReadOnly, steps, t, taskId, updateStepMutation]
  );

  const handleSelectProofFile = useCallback(
    (file) => {
      if (isReadOnly || !file) return;

      if (!PROOF_CONSTRAINTS.acceptedTypes.includes(file.type)) {
        setProofErrorKey('errorType');
        return;
      }

      if (file.size > PROOF_CONSTRAINTS.maxSizeBytes) {
        setProofErrorKey('errorSize');
        return;
      }

      const previewUrl = registerObjectUrl(file);
      uploadedProofKeyRef.current = null;
      setProofPhoto({
        file,
        name: file.name,
        size: file.size,
        previewUrl,
      });
      setProofErrorKey('');
      setSubmissionErrorState(null);
    },
    [isReadOnly, registerObjectUrl]
  );

  const removeProofPhoto = useCallback(() => {
    if (isReadOnly) return;
    uploadedProofKeyRef.current = null;
    setProofPhoto(null);
    setProofErrorKey('');
  }, [isReadOnly]);

  const updateNotes = useCallback(
    (value) => {
      if (isReadOnly) return;
      setNotes(String(value || '').slice(0, NOTES_MAX_LENGTH));
    },
    [isReadOnly]
  );

  const appendQuickNote = useCallback(
    (snippet) => {
      if (isReadOnly || !snippet) return;
      setNotes((prev) => {
        const next = prev ? `${prev}\n${snippet}` : snippet;
        return next.slice(0, NOTES_MAX_LENGTH);
      });
    },
    [isReadOnly]
  );

  const handleSelectReceiptFile = useCallback(
    (file) => {
      if (isReadOnly || !file) return;
      if (!RECEIPT_CONSTRAINTS.acceptedTypes.includes(file.type)) {
        setExpenseApiError('');
        setExpenseErrorKey('receiptType');
        return;
      }
      if (file.size > RECEIPT_CONSTRAINTS.maxSizeBytes) {
        setExpenseApiError('');
        setExpenseErrorKey('receiptSize');
        return;
      }
      const previewUrl = registerObjectUrl(file);
      setPendingReceipt({
        file,
        name: file.name,
        size: file.size,
        previewUrl,
      });
      setExpenseErrorKey('');
      setExpenseApiError('');
    },
    [isReadOnly, registerObjectUrl]
  );

  const clearPendingReceipt = useCallback(() => {
    setPendingReceipt(null);
  }, []);

  const addExpense = useCallback(
    async (event) => {
      if (event) event.preventDefault();
      if (isReadOnly || !taskId) return;

      const trimmedDesc = expenseDescription.trim();
      const parsedAmount = Number(expenseAmount);

      if (!trimmedDesc) {
        setExpenseApiError('');
        setExpenseErrorKey('descriptionRequired');
        return;
      }
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 5000) {
        setExpenseApiError('');
        setExpenseErrorKey('amountInvalid');
        return;
      }

      setExpenseErrorKey('');
      setExpenseApiError('');

      try {
        await ensureTaskInProgress();
        await addExpenseMutation.mutateAsync({
          description: trimmedDesc,
          amount: Math.round(parsedAmount * 100),
          receiptUrl: pendingReceipt?.name || undefined,
        });
        setExpenseDescriptionState('');
        setExpenseAmountState('');
        setPendingReceipt(null);
      } catch (err) {
        setExpenseApiError(getLocalizedApiErrorMessage(err, t));
      }
    },
    [
      addExpenseMutation,
      ensureTaskInProgress,
      expenseAmount,
      expenseDescription,
      isReadOnly,
      pendingReceipt,
      t,
      taskId,
    ]
  );

  const removeExpense = useCallback(() => {
    // Backend does not expose expense deletion once logged
  }, []);

  const submitCompletion = useCallback(async () => {
    if (!taskId || (!proofPhoto?.file && existingProofs.length === 0)) return;
    try {
      await ensureTaskInProgress();

      const currentFileKey = proofPhoto?.file
        ? `${taskId}:${proofPhoto.file.name}:${proofPhoto.file.size}:${proofPhoto.file.lastModified}`
        : null;

      if (
        proofPhoto?.file &&
        currentFileKey !== uploadedProofKeyRef.current &&
        existingProofs.length < 5
      ) {
        await uploadProofsMutation.mutateAsync([proofPhoto.file]);
        uploadedProofKeyRef.current = currentFileKey;
      }

      await completeTaskMutation.mutateAsync({
        report: notes.trim() || t('common:status.pendingClientReview'),
      });
      setSubmittedTaskSummary({
        ...selectedTask,
        status: TASK_STATUS.PENDING_CLIENT_REVIEW,
      });
      setSubmittedDate(new Date());
      setSubmissionErrorState(null);
    } catch (err) {
      tasksQuery.refetch();
      taskDetailQuery.refetch();
      setSubmissionErrorState({
        message: getLocalizedApiErrorMessage(err, t),
      });
    }
  }, [
    completeTaskMutation,
    ensureTaskInProgress,
    existingProofs.length,
    notes,
    proofPhoto,
    selectedTask,
    t,
    taskDetailQuery,
    taskId,
    tasksQuery,
    uploadProofsMutation,
  ]);

  const requestSubmitReview = useCallback(async () => {
    if (isReadOnly) return;

    const remaining = steps.length - completedStepsCount;
    const missingSteps = !allStepsCompleted;
    const missingProof = !hasProofReady;

    if (missingSteps && missingProof) {
      setSubmissionErrorState({ key: 'missingStepsAndProof', count: remaining });
      return;
    }
    if (missingSteps) {
      setSubmissionErrorState({ key: 'missingStepsOnly', count: remaining });
      return;
    }
    if (missingProof) {
      setSubmissionErrorState({ key: 'missingProofOnly', count: 0 });
      return;
    }

    setSubmissionErrorState(null);
    await submitCompletion();
  }, [
    allStepsCompleted,
    completedStepsCount,
    hasProofReady,
    isReadOnly,
    steps.length,
    submitCompletion,
  ]);

  const proofError = proofErrorKey ? t(`taskCompletion.proof.${proofErrorKey}`) : '';
  const expenseError =
    expenseApiError ||
    (expenseErrorKey
      ? t(`taskCompletion.expenses.errors.${expenseErrorKey}`, {
          min: formatCurrency(0, { language }),
          max: formatCurrency(5000, { language }),
        })
      : '');
  const submissionError = submissionErrorState?.message
    ? submissionErrorState.message
    : submissionErrorState?.key
      ? t(`taskCompletion.expenses.errors.${submissionErrorState.key}`, {
          count: submissionErrorState.count,
        })
      : '';
  const submittedAt = submittedDate
    ? formatTime(submittedDate, { language, hour: 'numeric', minute: '2-digit' })
    : null;

  return {
    isLoading:
      tasksQuery.isLoading ||
      (Boolean(taskId) && taskDetailQuery.isLoading && !selectedTask),
    error: tasksQuery.error || taskDetailQuery.error,
    refetch: () => {
      tasksQuery.refetch();
      if (taskId) taskDetailQuery.refetch();
    },
    taskSummary,
    taskStatus,
    isSubmitted,
    isReadOnly,
    hasProofReady,
    isSubmitting:
      onTheWayMutation.isPending ||
      startTaskMutation.isPending ||
      uploadProofsMutation.isPending ||
      completeTaskMutation.isPending,
    submittedAt,
    steps,
    completedStepsCount,
    allStepsCompleted,
    toggleStep,
    proofPhoto,
    proofError,
    handleSelectProofFile,
    removeProofPhoto,
    notes,
    updateNotes,
    appendQuickNote,
    expenses,
    totalExpenses,
    expenseDescription,
    setExpenseDescription,
    expenseAmount,
    setExpenseAmount,
    pendingReceipt,
    expenseError,
    setExpenseError: setExpenseErrorKey,
    handleSelectReceiptFile,
    clearPendingReceipt,
    addExpense,
    removeExpense,
    notifications: [],
    unreadNotificationsCount: 0,
    markAllNotificationsRead: () => {},
    isReadyToSubmit,
    submissionError,
    requestSubmitReview,
  };
}

export default useTaskCompletion;
