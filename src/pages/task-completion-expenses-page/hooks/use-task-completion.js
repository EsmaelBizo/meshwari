import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useAddTaskExpense,
  useCompleteTask,
  useTaskExpenses,
  useTasks,
  useTaskSteps,
  useUpdateTaskStep,
  useUploadTaskProofs,
} from '../../../hooks/tasks/use-tasks';
import { getPersonDisplayName } from '../../../components/auth/auth-navigation';
import { centsToUnits, formatCurrency, formatDate, formatTime } from '../../../i18n/formatters';
import {
  INITIAL_CHECKLIST_STEPS,
  INITIAL_EXPENSES,
  INITIAL_TASK_SUMMARY,
  NOTES_MAX_LENGTH,
  PROOF_CONSTRAINTS,
  RECEIPT_CONSTRAINTS,
} from '../data/task-completion-data';

/**
 * TaskCompletionExpenses workflow hook connected to:
 * - GET /tasks?status=IN_PROGRESS
 * - GET /tasks/:id/steps & PATCH /tasks/:id/steps/:stepId
 * - GET /tasks/:id/expenses & POST /tasks/:id/expenses (cents)
 * - POST /tasks/:id/proofs (multipart/form-data)
 * - PATCH /tasks/:id/complete
 */
export function useTaskCompletion() {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  const activeTasksQuery = useTasks({ status: 'IN_PROGRESS', page: 1, limit: 5 });
  const activeTask = activeTasksQuery.data?.items?.[0] || null;
  const taskId = activeTask?.id || null;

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
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [submissionErrorState, setSubmissionErrorState] = useState(null);
  const [submittedDate, setSubmittedDate] = useState(null);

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
    if (!activeTask) return INITIAL_TASK_SUMMARY;
    const clientName = getPersonDisplayName(activeTask.client, '');
    return {
      ...INITIAL_TASK_SUMMARY,
      id: activeTask.id,
      taskCode: `TSK-${activeTask.id}`,
      title: activeTask.category?.name || activeTask.description || INITIAL_TASK_SUMMARY.title,
      clientName,
      address: activeTask.address || INITIAL_TASK_SUMMARY.address,
      scheduledDate: activeTask.scheduledAt
        ? formatDate(activeTask.scheduledAt, { language })
        : INITIAL_TASK_SUMMARY.scheduledDate,
      hourlyRate: centsToUnits(activeTask.hourlyRate ?? 0),
      hours: Number(activeTask.hours ?? 1),
      status: String(activeTask.status || 'IN_PROGRESS').toLowerCase(),
    };
  }, [activeTask, language]);

  const taskStatus = taskSummary.status;
  const isSubmitted = taskStatus === 'pending_client_review' || Boolean(submittedDate);

  const steps = useMemo(() => {
    const apiSteps = stepsQuery.data;
    if (!apiSteps || apiSteps.length === 0) return INITIAL_CHECKLIST_STEPS;
    return apiSteps.map((s) => ({
      id: s.id,
      title: s.title,
      completed: Boolean(s.isDone),
    }));
  }, [stepsQuery.data]);

  const expenses = useMemo(() => {
    const apiExpenses = expensesQuery.data;
    if (!apiExpenses) return INITIAL_EXPENSES;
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

  const allStepsCompleted = steps.length > 0 && completedStepsCount === steps.length;

  const totalExpenses = useMemo(
    () => expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [expenses]
  );

  const isReadyToSubmit = allStepsCompleted && Boolean(proofPhoto);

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
        isSample: false,
      });
      setProofErrorKey('');
      setSubmissionErrorState(null);
    },
    [isSubmitted, registerObjectUrl]
  );

  const useSampleProofPhoto = useCallback(() => {
    // Disabled in live mode; user must select an actual image file
    setProofErrorKey('errorMissing');
  }, []);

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

  const requestSubmitReview = useCallback(() => {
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
    setIsReviewModalOpen(true);
  }, [allStepsCompleted, completedStepsCount, isSubmitted, proofPhoto, steps.length]);

  const closeReviewModal = useCallback(() => {
    setIsReviewModalOpen(false);
  }, []);

  const confirmDemoSubmission = useCallback(async () => {
    if (!taskId || !proofPhoto?.file) return;
    try {
      await uploadProofsMutation.mutateAsync([proofPhoto.file]);
      await completeTaskMutation.mutateAsync({
        report: notes.trim() || 'Task completed.',
      });
      setSubmittedDate(new Date());
      setIsReviewModalOpen(false);
      setSubmissionErrorState(null);
    } catch {
      setSubmissionErrorState({ key: 'submitFailed', count: 0 });
    }
  }, [completeTaskMutation, notes, proofPhoto, taskId, uploadProofsMutation]);

  const reopenForEditing = useCallback(() => {
    setSubmissionErrorState(null);
  }, []);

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
    useSampleProofPhoto,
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
    isReviewModalOpen,
    requestSubmitReview,
    closeReviewModal,
    confirmDemoSubmission,
    reopenForEditing,
  };
}

export default useTaskCompletion;
