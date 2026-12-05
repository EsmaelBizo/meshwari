import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  useAddTaskExpense,
  useCompleteTask,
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
  const explicitTaskQuery = useTaskDetail(requestedTaskId);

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

  const selectedTask = explicitTaskQuery.data || selectedFromList;
  const taskId = requestedTaskId || selectedTask?.id || null;

  const stepsQuery = useTaskSteps(taskId);
  const expensesQuery = useTaskExpenses(taskId);
  const updateStepMutation = useUpdateTaskStep(taskId);
  const addExpenseMutation = useAddTaskExpense(taskId);
  const uploadProofsMutation = useUploadTaskProofs(taskId);
  const completeTaskMutation = useCompleteTask(taskId);

  const [proofPhoto, setProofPhoto] = useState(null);
  const [proofErrorKey, setProofErrorKey] = useState('');
  const [notes, setNotes] = useState('');

  // Expense form draft state
  const [expenseDescription, setExpenseDescription] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [pendingReceipt, setPendingReceipt] = useState(null);
  const [expenseErrorKey, setExpenseErrorKey] = useState('');

  // Submission review & feedback state
  const [submissionErrorState, setSubmissionErrorState] = useState(null);
  const [submittedDate, setSubmittedDate] = useState(null);
  const [submittedTaskSummary, setSubmittedTaskSummary] = useState(null);

  const createdUrlsRef = useRef([]);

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

  const isReadyToSubmit = Boolean(taskId) && allStepsCompleted && Boolean(proofPhoto);

  const toggleStep = useCallback(
    (stepId) => {
      if (isSubmitted || !taskId) return;
      const target = steps.find((s) => s.id === stepId);
      if (!target) return;
      updateStepMutation.mutate({ stepId, isDone: !target.completed });
      setSubmissionErrorState(null);
    },
    [isSubmitted, steps, taskId, updateStepMutation]
  );

  const handleSelectProofFile = useCallback(
    (file) => {
      if (isSubmitted || !file) return;

      if (!PROOF_CONSTRAINTS.acceptedTypes.includes(file.type)) {
        setProofErrorKey('errorType');
        return;
      }

      if (file.size > PROOF_CONSTRAINTS.maxSizeBytes) {
        setProofErrorKey('errorSize');
        return;
      }

      const previewUrl = registerObjectUrl(file);
      setProofPhoto({
        file,
        name: file.name,
        size: file.size,
        previewUrl,
      });
      setProofErrorKey('');
      setSubmissionErrorState(null);
    },
    [isSubmitted, registerObjectUrl]
  );

  const removeProofPhoto = useCallback(() => {
    if (isSubmitted) return;
    setProofPhoto(null);
    setProofErrorKey('');
  }, [isSubmitted]);

  const updateNotes = useCallback(
    (value) => {
      if (isSubmitted) return;
      setNotes(String(value || '').slice(0, NOTES_MAX_LENGTH));
    },
    [isSubmitted]
  );

  const appendQuickNote = useCallback(
    (snippet) => {
      if (isSubmitted || !snippet) return;
      setNotes((prev) => {
        const next = prev ? `${prev}\n${snippet}` : snippet;
        return next.slice(0, NOTES_MAX_LENGTH);
      });
    },
    [isSubmitted]
  );

  const handleSelectReceiptFile = useCallback(
    (file) => {
      if (isSubmitted || !file) return;
      if (!RECEIPT_CONSTRAINTS.acceptedTypes.includes(file.type)) {
        setExpenseErrorKey('receiptType');
        return;
      }
      if (file.size > RECEIPT_CONSTRAINTS.maxSizeBytes) {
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
    },
    [isSubmitted, registerObjectUrl]
  );

  const clearPendingReceipt = useCallback(() => {
    setPendingReceipt(null);
  }, []);

  const addExpense = useCallback(
    async (event) => {
      if (event) event.preventDefault();
      if (isSubmitted || !taskId) return;

      const trimmedDesc = expenseDescription.trim();
      const parsedAmount = Number(expenseAmount);

      if (!trimmedDesc) {
        setExpenseErrorKey('descriptionRequired');
        return;
      }
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 5000) {
        setExpenseErrorKey('amountInvalid');
        return;
      }

      try {
        await addExpenseMutation.mutateAsync({
          description: trimmedDesc,
          amount: Math.round(parsedAmount * 100),
          receiptUrl: pendingReceipt?.name || undefined,
        });
        setExpenseDescription('');
        setExpenseAmount('');
        setPendingReceipt(null);
        setExpenseErrorKey('');
      } catch {
        setExpenseErrorKey('submitFailed');
      }
    },
    [addExpenseMutation, expenseAmount, expenseDescription, isSubmitted, pendingReceipt, taskId]
  );

  const removeExpense = useCallback(() => {
    // Backend does not expose expense deletion once logged
  }, []);

  const submitCompletion = useCallback(async () => {
    if (!taskId || !proofPhoto?.file) return;
    try {
      await uploadProofsMutation.mutateAsync([proofPhoto.file]);
      await completeTaskMutation.mutateAsync({
        report: notes.trim() || t('common:status.pendingClientReview'),
      });
      setSubmittedTaskSummary(selectedTask);
      setSubmittedDate(new Date());
      setSubmissionErrorState(null);
    } catch {
      setSubmissionErrorState({ key: 'submitFailed', count: 0 });
    }
  }, [completeTaskMutation, notes, proofPhoto, selectedTask, t, taskId, uploadProofsMutation]);

  const requestSubmitReview = useCallback(async () => {
    if (isSubmitted) return;

    const remaining = steps.length - completedStepsCount;
    const missingSteps = !allStepsCompleted;
    const missingProof = !proofPhoto;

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
    isSubmitted,
    proofPhoto,
    steps.length,
    submitCompletion,
  ]);

  const proofError = proofErrorKey ? t(`taskCompletion.proof.${proofErrorKey}`) : '';
  const expenseError = expenseErrorKey
    ? t(`taskCompletion.expenses.errors.${expenseErrorKey}`, {
        min: formatCurrency(0, { language }),
        max: formatCurrency(5000, { language }),
      })
    : '';
  const submissionError = submissionErrorState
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
      (Boolean(requestedTaskId) && explicitTaskQuery.isLoading && !explicitTaskQuery.data),
    error: tasksQuery.error || explicitTaskQuery.error,
    refetch: () => {
      tasksQuery.refetch();
      if (requestedTaskId) explicitTaskQuery.refetch();
    },
    taskSummary,
    taskStatus,
    isSubmitted,
    isSubmitting:
      uploadProofsMutation.isPending || completeTaskMutation.isPending,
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
