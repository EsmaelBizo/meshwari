import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle2, ClipboardX, X } from 'lucide-react';
import {
  getPersonDisplayName,
  getUserInitials,
} from '../../components/auth/auth-navigation';
import Reveal from '../../components/shared/reveal';
import TaskChatDrawer from '../../components/shared/task-chat-drawer';
import Button from '../../components/ui/button';
import {
  useCompleteTask,
  useOnTheWayTask,
  useStartTask,
  useTaskDetail,
  useTasks,
  useUpdateTaskStep,
} from '../../hooks/tasks/use-tasks';
import { formatCurrency, formatDate, formatTime } from '../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import { useAuthStore } from '../../store/auth-store';
import MascotLoader from '../../components/shared/mascot-loader/mascot-loader';
import AssistantTopNav from './components/assistant-top-nav';
import CompletionExpensesModal from './components/completion-expenses-modal';
import TaskExecutionCard from './components/task-execution-card';
import TaskHeaderBar from './components/task-header-bar';
import TaskInstructionsPanel from './components/task-instructions-panel';
import UpdateStatusModal from './components/update-status-modal';
import {
  ASSISTANT_NAV_ITEMS,
  TASK_STATUS_OPTIONS,
} from './data/active-task-data';
import { useTaskTimer } from './hooks/use-task-timer';

const API_STATUS_TO_UI = {
  ACCEPTED: 'accepted',
  ON_THE_WAY: 'en_route_pickup',
  IN_PROGRESS: 'in_progress',
  PENDING_CLIENT_REVIEW: 'completed',
  AWAITING_PAYMENT: 'completed',
  COMPLETED: 'completed',
};

function mapTaskFromApi(apiTask, lang, t) {
  if (!apiTask) return null;
  const clientName = getPersonDisplayName(apiTask.client, '');
  const scheduledLabel = apiTask.scheduledAt
    ? `${formatDate(apiTask.scheduledAt, { language: lang })} · ${formatTime(apiTask.scheduledAt, { language: lang })}`
    : '';
  const elapsedSeconds = apiTask.startedAt
    ? Math.max(0, Math.floor((Date.now() - new Date(apiTask.startedAt).getTime()) / 1000))
    : 0;

  return {
    id: apiTask.id,
    code: `MW-${apiTask.id}`,
    title: apiTask.category?.name || apiTask.description || t('common:taskFallbackTitle', { id: apiTask.id }),
    clientName,
    slotLabel: scheduledLabel,
    status: API_STATUS_TO_UI[apiTask.status] || 'in_progress',
    apiStatus: apiTask.status,
    initialElapsedSeconds: elapsedSeconds,
    pickupLocation: apiTask.pickupAddress || apiTask.preferredStore || '',
    dropoffLocation: apiTask.address || '',
    specialInstructions: apiTask.description || '',
    privacyNotice: '',
    steps: Array.isArray(apiTask.steps)
      ? apiTask.steps.map((s) => ({
          id: s.id,
          title: s.title,
          completed: Boolean(s.isDone),
        }))
      : [],
    activityLog: [],
  };
}

/**
 * ActiveTaskPage — Meshwari Assistant Active Task execution interface.
 * Connected to GET /tasks, GET /tasks/:id, PATCH /tasks/:id/on-the-way,
 * PATCH /tasks/:id/start, PATCH /tasks/:id/steps/:stepId, and PATCH /tasks/:id/complete.
 */
export function ActiveTaskPage({
  initialTask,
  showNavigation = true,
  isLoading: isLoadingProp = false,
  error: errorProp = null,
  onRetry,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const shouldFetchLive = !initialTask && isAuthenticated;
  const tasksQuery = useTasks(
    { page: 1, limit: 20 },
    { enabled: shouldFetchLive }
  );

  const activeApiTaskSummary = useMemo(() => {
    const items = tasksQuery.data?.items || [];
    const priority = ['IN_PROGRESS', 'ON_THE_WAY', 'ACCEPTED', 'PENDING_CLIENT_REVIEW'];
    for (const status of priority) {
      const found = items.find((item) => item.status === status);
      if (found) return found;
    }
    return null;
  }, [tasksQuery.data]);

  const liveTaskId = activeApiTaskSummary?.id ?? null;
  const taskDetailQuery = useTaskDetail(shouldFetchLive ? liveTaskId : null);

  const onTheWayMutation = useOnTheWayTask();
  const startTaskMutation = useStartTask();
  const updateStepMutation = useUpdateTaskStep(liveTaskId);
  const completeTaskMutation = useCompleteTask(liveTaskId);

  const user = useAuthStore((state) => state.user);
  const assistantProfile = useMemo(() => {
    const name = getPersonDisplayName(user, t('common:roles.assistant', { defaultValue: 'Assistant' }));
    return {
      name,
      initials: getUserInitials(name),
    };
  }, [t, user]);

  const [localTaskOverrides, setLocalTaskOverrides] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [completionRecord, setCompletionRecord] = useState(null);
  const [feedbackBanner, setFeedbackBanner] = useState(null);

  const baseTask = useMemo(() => {
    if (initialTask) return initialTask;
    const raw = taskDetailQuery.data || activeApiTaskSummary;
    return mapTaskFromApi(raw, language, t);
  }, [initialTask, taskDetailQuery.data, activeApiTaskSummary, language, t]);

  const task = useMemo(() => {
    if (!baseTask) return null;
    return { ...baseTask, ...localTaskOverrides };
  }, [baseTask, localTaskOverrides]);

  const isLoading = isLoadingProp || (shouldFetchLive && tasksQuery.isLoading);
  const error = errorProp || (shouldFetchLive ? tasksQuery.error : null);

  const isCompleted = task?.status === 'completed';

  const { formattedTime, isRunning, toggleRunning, pause } = useTaskTimer(
    task?.initialElapsedSeconds ?? 0,
    Boolean(task) && task.status !== 'completed'
  );

  const statusMeta = useMemo(() => {
    return (
      TASK_STATUS_OPTIONS.find((item) => item.value === task?.status) ||
      TASK_STATUS_OPTIONS[2]
    );
  }, [task?.status]);

  const taskSteps = task?.steps;
  const completedStepsCount = useMemo(() => {
    if (!taskSteps?.length) return 0;
    return taskSteps.filter((step) => step.completed).length;
  }, [taskSteps]);

  const progressPercent = useMemo(() => {
    if (!taskSteps?.length) return 0;
    return Math.round((completedStepsCount / taskSteps.length) * 100);
  }, [completedStepsCount, taskSteps]);

  const getCurrentTimeLabel = () =>
    formatTime(new Date(), { language, hour: 'numeric', minute: '2-digit' });

  const showToast = (message) => {
    setFeedbackBanner(message);
  };

  const handleSelectNav = (navId) => {
    if (navId === 'completion-expenses') {
      setIsCompletionModalOpen(true);
      return;
    }
    if (navId !== 'active-tasks') {
      showToast(t('activeTask.states.standaloneNavToast'));
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleToggleStep = async (stepId) => {
    if (!task) return;
    const targetStep = task.steps.find((step) => step.id === stepId);
    const nextDone = !targetStep?.completed;

    if (shouldFetchLive && liveTaskId) {
      try {
        await updateStepMutation.mutateAsync({ stepId, isDone: nextDone });
      } catch {
        // Fallback optimistic state still prevented if API fails
        return;
      }
    } else {
      const updatedSteps = task.steps.map((step) =>
        step.id === stepId ? { ...step, completed: nextDone } : step
      );
      const allDone = updatedSteps.every((step) => step.completed);
      setLocalTaskOverrides((prev) => ({
        ...prev,
        steps: updatedSteps,
        status: allDone ? 'completed' : task.status === 'completed' ? 'in_progress' : task.status,
      }));
    }
  };

  const handleSaveStatus = async ({ status, note }) => {
    const matchedStatus =
      TASK_STATUS_OPTIONS.find((opt) => opt.value === status) || statusMeta;
    const statusLabel = t(`activeTask.statuses.${matchedStatus.value}.label`, {
      defaultValue: matchedStatus.label,
    });

    if (shouldFetchLive && liveTaskId) {
      try {
        if (status === 'en_route_pickup') {
          await onTheWayMutation.mutateAsync(liveTaskId);
        } else if (status === 'in_progress') {
          await startTaskMutation.mutateAsync(liveTaskId);
        } else if (status === 'completed') {
          await completeTaskMutation.mutateAsync({
            report: note || t('activeTask.statuses.completed.label'),
          });
        }
      } catch {
        setIsStatusModalOpen(false);
        return;
      }
    } else if (task) {
      setLocalTaskOverrides((prev) => ({
        ...prev,
        status,
        activityLog: [
          {
            id: `log-${Date.now()}`,
            status,
            label: t('activeTask.log.statusSet', { status: statusLabel }),
            note,
            timestamp: getCurrentTimeLabel(),
          },
          ...(prev.activityLog || task.activityLog || []),
        ],
      }));
    }

    if (status === 'completed') {
      pause();
    }

    setIsStatusModalOpen(false);
    showToast(t('activeTask.states.statusUpdatedToast', { status: statusLabel }));
  };

  const handleSubmitCompletion = async (record) => {
    setCompletionRecord(record);

    if (shouldFetchLive && liveTaskId) {
      try {
        await completeTaskMutation.mutateAsync({
          report: record.proofNote || t('activeTask.statuses.completed.label'),
        });
      } catch {
        setIsCompletionModalOpen(false);
        return;
      }
    } else if (task) {
      const updatedSteps = task.steps.map((step) => ({ ...step, completed: true }));
      setLocalTaskOverrides((prev) => ({
        ...prev,
        status: 'completed',
        steps: updatedSteps,
        activityLog: [
          {
            id: `log-${Date.now()}`,
            status: 'completed',
            label: t('activeTask.log.completionSaved'),
            note:
              record.expensesTotal > 0
                ? t('activeTask.log.completionNoteWithExpenses', {
                    note: record.proofNote,
                    amount: formatCurrency(record.expensesTotal, { language }),
                  })
                : record.proofNote,
            timestamp: getCurrentTimeLabel(),
          },
          ...(prev.activityLog || task.activityLog || []),
        ],
      }));
    }

    pause();
    setIsCompletionModalOpen(false);
    showToast(t('activeTask.states.completionSavedToast'));
  };

  const taskTitle = task?.title || '';
  const clientName = task?.clientName || '';
  const slotLabel = task
    ? task.apiStatus
      ? task.slotLabel
      : t('activeTask.mock.slotLabel', { defaultValue: task.slotLabel })
    : '';

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showNavigation && (
        <AssistantTopNav
          navItems={ASSISTANT_NAV_ITEMS}
          activeNavId="active-tasks"
          onSelectNav={handleSelectNav}
          notifications={notifications}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          profile={assistantProfile}
        />
      )}

      <main className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        {/* Local Feedback Toast Banner */}
        {feedbackBanner && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] px-4 py-3 text-sm text-[var(--color-text-primary)] shadow-[var(--shadow-sm)]"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
              <span>{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label={t('activeTask.states.dismissAria')}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-glass)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Loading State (CONTRIBUTING.md Section 14) */}
        {isLoading ? (
          <div className="space-y-6">
            <MascotLoader
              isLoading={isLoading}
              size="large"
              message={t('activeTask.states.loadingAria')}
              className="py-4"
            />
            <div aria-hidden="true" className="space-y-6 animate-pulse">
              <div className="h-24 rounded-3xl bg-[var(--color-primary-soft-hover)]/70" />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="h-[520px] rounded-3xl bg-[var(--color-primary-soft-hover)]/70 lg:col-span-8" />
                <div className="h-[420px] rounded-3xl bg-[var(--color-primary-soft-hover)]/70 lg:col-span-4" />
              </div>
            </div>
          </div>
        ) : error ? (
          /* Error State */
          <section
            role="alert"
            className="mx-auto max-w-lg rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-error-bg)] text-[var(--color-error)]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-display text-xl font-bold text-[var(--color-text-primary)]">
              {t('activeTask.states.errorTitle')}
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              {typeof error === 'string'
                ? error
                : getLocalizedApiErrorMessage(error, t) || t('activeTask.states.errorFallback')}
            </p>
            {(onRetry || shouldFetchLive) && (
              <div className="mt-6">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onRetry || (() => tasksQuery.refetch())}
                >
                  {t('activeTask.states.tryAgain')}
                </Button>
              </div>
            )}
          </section>
        ) : !task ? (
          /* Empty State */
          <section className="mx-auto max-w-lg rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <ClipboardX className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-display text-xl font-bold text-[var(--color-text-primary)]">
              {t('activeTask.states.emptyTitle')}
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              {t('activeTask.states.emptyDescription')}
            </p>
          </section>
        ) : (
          /* Active Task Content */
          <>
            <TaskHeaderBar
              title={taskTitle}
              taskCode={task.code}
              clientName={clientName}
              slotLabel={slotLabel}
              formattedTime={formattedTime}
              isTimerRunning={isRunning}
              isCompleted={isCompleted}
              onToggleTimer={toggleRunning}
              onOpenChat={shouldFetchLive && task?.id ? () => setIsChatOpen(true) : undefined}
            />

            <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <Reveal delay={0} className="lg:col-span-8">
                <TaskExecutionCard
                  task={task}
                  statusMeta={statusMeta}
                  steps={task.steps}
                  progressPercent={progressPercent}
                  completedStepsCount={completedStepsCount}
                  hasCompletionRecord={Boolean(completionRecord)}
                  onToggleStep={handleToggleStep}
                  onOpenCompletionModal={() => setIsCompletionModalOpen(true)}
                  onOpenStatusModal={() => setIsStatusModalOpen(true)}
                />
              </Reveal>

              <Reveal delay={1} className="lg:col-span-4">
                <TaskInstructionsPanel
                  pickupLocation={task.pickupLocation}
                  dropoffLocation={task.dropoffLocation}
                  specialInstructions={task.specialInstructions}
                  privacyNotice={task.privacyNotice}
                  activityLog={task.activityLog}
                />
              </Reveal>
            </div>
          </>
        )}
      </main>

      {/* Modals (conditionally mounted for clean initial state without setState in useEffect) */}
      {task && isStatusModalOpen && (
        <UpdateStatusModal
          currentStatus={task.status}
          statusOptions={TASK_STATUS_OPTIONS}
          onClose={() => setIsStatusModalOpen(false)}
          onSaveStatus={handleSaveStatus}
        />
      )}

      {task && isCompletionModalOpen && (
        <CompletionExpensesModal
          task={task}
          existingRecord={completionRecord}
          onClose={() => setIsCompletionModalOpen(false)}
          onSubmitCompletion={handleSubmitCompletion}
        />
      )}

      {task && (
        <TaskChatDrawer
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          taskId={task.id}
          taskCode={task.code}
          participantName={clientName}
        />
      )}
    </div>
  );
}

export default ActiveTaskPage;
