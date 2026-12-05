import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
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
  useOnTheWayTask,
  useStartTask,
  useTaskDetail,
  useTaskSteps,
  useTasks,
  useUpdateTaskStep,
} from '../../hooks/tasks/use-tasks';
import { centsToUnits, formatDate, formatTime } from '../../i18n/formatters';
import {
  normalizeTaskStatus,
  TASK_STATUS,
} from '../../constants/task-status';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import { useAuthStore } from '../../store/auth-store';
import MascotLoader from '../../components/shared/mascot-loader/mascot-loader';
import AssistantTopNav from './components/assistant-top-nav';
import TaskExecutionCard from './components/task-execution-card';
import TaskHeaderBar from './components/task-header-bar';
import TaskInstructionsPanel from './components/task-instructions-panel';
import UpdateStatusModal from './components/update-status-modal';
import {
  ASSISTANT_NAV_ITEMS,
  TASK_STATUS_OPTIONS,
} from './data/active-task-data';
import { useTaskTimer } from './hooks/use-task-timer';

const ACTIVE_TASK_STATUSES = [
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.ON_THE_WAY,
  TASK_STATUS.ACCEPTED,
  TASK_STATUS.PENDING_CLIENT_REVIEW,
];

function mapTaskFromApi(apiTask, lang, t) {
  if (!apiTask) return null;
  const clientName =
    getPersonDisplayName(apiTask.client, '') || t('common:roles.client');
  const scheduledLabel = apiTask.scheduledAt
    ? `${formatDate(apiTask.scheduledAt, { language: lang })} · ${formatTime(apiTask.scheduledAt, { language: lang })}`
    : '—';
  const elapsedSeconds = apiTask.startedAt
    ? Math.max(0, Math.floor((Date.now() - new Date(apiTask.startedAt).getTime()) / 1000))
    : 0;

  const hours = Number(apiTask.hours ?? 1);
  const hourlyCents = Number(apiTask.hourlyRate ?? apiTask.category?.hourlyRate);
  const totalPriceCents = Number(apiTask.totalPrice);
  const paymentCents =
    Number.isFinite(totalPriceCents) && totalPriceCents > 0
      ? totalPriceCents
      : Number.isFinite(hourlyCents) && hourlyCents > 0
        ? hours * hourlyCents
        : null;

  const categoryTitle =
    apiTask.category?.name ||
    apiTask.description ||
    t('common:taskFallbackTitle', { id: apiTask.id });

  const durationText = `${hours} ${hours === 1 ? t('common:units.hour') : t('common:units.hours')}`;
  const canonicalStatus = normalizeTaskStatus(apiTask.status, TASK_STATUS.ACCEPTED);

  return {
    id: apiTask.id,
    code: `MW-${apiTask.id}`,
    title: categoryTitle,
    category: categoryTitle,
    clientName,
    slotLabel: scheduledLabel,
    scheduledTime: scheduledLabel,
    estimatedTime: durationText,
    status: canonicalStatus,
    apiStatus: apiTask.status,
    paymentAmount: paymentCents == null ? null : centsToUnits(paymentCents),
    initialElapsedSeconds: elapsedSeconds,
    pickupLocation: {
      label: apiTask.preferredStore || t('activeTask.instructions.pickupLocation'),
      address: apiTask.pickupAddress || apiTask.preferredStore || '—',
      note: '',
    },
    dropoffLocation: {
      label: t('activeTask.instructions.dropoffLocation'),
      address: apiTask.address || '—',
      note: '',
    },
    specialInstructions: apiTask.description || '—',
    privacyNotice: {
      title: t('activeTask.instructions.privacyTitle'),
      description: t('activeTask.instructions.privacyDescription'),
    },
    steps: Array.isArray(apiTask.steps)
      ? apiTask.steps.map((s, idx) => ({
          id: s.id,
          number: idx + 1,
          title: s.title,
          description: s.description || '',
          completed: Boolean(s.isDone),
        }))
      : [],
    activityLog: [],
  };
}

/**
 * ActiveTaskPage — Meshwari Assistant Active Task execution interface.
 * Connected to GET /tasks, GET /tasks/:id, PATCH /tasks/:id/on-the-way,
 * PATCH /tasks/:id/start, PATCH /tasks/:id/steps/:stepId.
 */
export function ActiveTaskPage({
  initialTask,
  showNavigation = true,
  onOpenCompletionPage,
  isLoading: isLoadingProp = false,
  error: errorProp = null,
  onRetry,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const requestedTaskId = location.state?.taskId
    ? Number(location.state.taskId)
    : null;

  const shouldFetchLive = !initialTask && isAuthenticated;
  const tasksQuery = useTasks(
    { page: 1, limit: 20 },
    { enabled: shouldFetchLive }
  );

  const activeApiTaskSummary = useMemo(() => {
    const items = tasksQuery.data?.items || [];
    if (requestedTaskId) {
      const explicit = items.find((item) => Number(item.id) === requestedTaskId);
      if (explicit && ACTIVE_TASK_STATUSES.includes(explicit.status)) {
        return explicit;
      }
    }
    for (const status of ACTIVE_TASK_STATUSES) {
      const found = items.find((item) => item.status === status);
      if (found) return found;
    }
    return null;
  }, [requestedTaskId, tasksQuery.data]);

  const liveTaskId = activeApiTaskSummary?.id || null;
  const taskDetailQuery = useTaskDetail(shouldFetchLive ? liveTaskId : null);
  const taskStepsQuery = useTaskSteps(shouldFetchLive ? liveTaskId : null);

  const onTheWayMutation = useOnTheWayTask();
  const startTaskMutation = useStartTask();
  const updateStepMutation = useUpdateTaskStep(liveTaskId);

  const user = useAuthStore((state) => state.user);
  const assistantProfile = useMemo(() => {
    const name = getPersonDisplayName(user, t('common:roles.assistant'));
    return {
      name,
      initials: getUserInitials(name),
    };
  }, [t, user]);

  const [localTaskOverrides, setLocalTaskOverrides] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState(null);

  const baseTask = useMemo(() => {
    if (initialTask) return initialTask;
    const raw = taskDetailQuery.data || activeApiTaskSummary;
    if (!raw || !ACTIVE_TASK_STATUSES.includes(normalizeTaskStatus(raw.status, ''))) {
      return null;
    }
    return mapTaskFromApi(raw, language, t);
  }, [initialTask, taskDetailQuery.data, activeApiTaskSummary, language, t]);

  const task = useMemo(() => {
    if (!baseTask) return null;
    return { ...baseTask, ...localTaskOverrides };
  }, [baseTask, localTaskOverrides]);

  const isLoading =
    isLoadingProp ||
    (shouldFetchLive &&
      (tasksQuery.isLoading ||
        (Boolean(liveTaskId) &&
          (taskDetailQuery.isLoading || taskStepsQuery.isLoading) &&
          (!taskDetailQuery.data || !taskStepsQuery.data))));
  const error =
    errorProp ||
    (shouldFetchLive
      ? tasksQuery.error || taskDetailQuery.error || taskStepsQuery.error
      : null);

  const taskSteps = useMemo(() => {
    if (!shouldFetchLive) return task?.steps || [];
    return (taskStepsQuery.data || []).map((step, index) => ({
      id: step.id,
      number: index + 1,
      title: step.title,
      description: step.description || '',
      completed: Boolean(step.isDone),
    }));
  }, [shouldFetchLive, task?.steps, taskStepsQuery.data]);

  const isCompleted =
    task?.status === TASK_STATUS.PENDING_CLIENT_REVIEW ||
    task?.status === TASK_STATUS.AWAITING_PAYMENT ||
    task?.status === TASK_STATUS.COMPLETED;

  const { formattedTime, isRunning, toggleRunning } = useTaskTimer(
    task?.initialElapsedSeconds ?? 0,
    Boolean(task) && !isCompleted
  );

  const statusMeta = useMemo(() => {
    return (
      TASK_STATUS_OPTIONS.find((item) => item.value === task?.status) || {
        value: task?.status || TASK_STATUS.ACCEPTED,
        translationKey: 'accepted',
        badgeClass: TASK_STATUS_OPTIONS[0].badgeClass,
      }
    );
  }, [task?.status]);

  const completedStepsCount = useMemo(() => {
    if (!taskSteps?.length) return 0;
    return taskSteps.filter((step) => step.completed).length;
  }, [taskSteps]);

  const progressPercent = useMemo(() => {
    if (!taskSteps?.length) return 0;
    return Math.round((completedStepsCount / taskSteps.length) * 100);
  }, [completedStepsCount, taskSteps]);

  const showToast = (message) => {
    setFeedbackBanner(message);
  };

  const openCompletion = () => {
    onOpenCompletionPage?.(task?.id);
  };

  const handleSelectNav = (navId) => {
    if (navId === 'completion-expenses') {
      openCompletion();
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
    const targetStep = taskSteps.find((step) => step.id === stepId);
    if (!targetStep) return;
    const nextDone = !targetStep?.completed;
    const allWillBeDone =
      nextDone &&
      taskSteps.every((step) => (step.id === stepId ? true : step.completed));

    if (shouldFetchLive && liveTaskId) {
      try {
        if (task.status === TASK_STATUS.ACCEPTED) {
          await onTheWayMutation.mutateAsync(liveTaskId);
          await startTaskMutation.mutateAsync(liveTaskId);
        } else if (task.status === TASK_STATUS.ON_THE_WAY) {
          await startTaskMutation.mutateAsync(liveTaskId);
        }
        await updateStepMutation.mutateAsync({ stepId, isDone: nextDone });
        if (allWillBeDone) {
          openCompletion();
        }
      } catch (err) {
        showToast(getLocalizedApiErrorMessage(err, t));
      }
    } else {
      const updatedSteps = taskSteps.map((step) =>
        step.id === stepId ? { ...step, completed: nextDone } : step
      );
      setLocalTaskOverrides((prev) => ({
        ...prev,
        steps: updatedSteps,
      }));
      if (allWillBeDone) {
        openCompletion();
      }
    }
  };

  const handleSaveStatus = async ({ status, note }) => {
    const matchedStatus =
      TASK_STATUS_OPTIONS.find((opt) => opt.value === status) || statusMeta;
    const statusLabel = t(`common:status.${matchedStatus.translationKey}`);

    if (status === TASK_STATUS.PENDING_CLIENT_REVIEW) {
      setIsStatusModalOpen(false);
      openCompletion();
      return;
    }

    if (shouldFetchLive && liveTaskId) {
      try {
        if (status === TASK_STATUS.ON_THE_WAY && task?.status === TASK_STATUS.ACCEPTED) {
          await onTheWayMutation.mutateAsync(liveTaskId);
        } else if (status === TASK_STATUS.IN_PROGRESS && task?.status !== TASK_STATUS.IN_PROGRESS) {
          if (task?.status === TASK_STATUS.ACCEPTED) {
            await onTheWayMutation.mutateAsync(liveTaskId);
          }
          await startTaskMutation.mutateAsync(liveTaskId);
        }
      } catch (err) {
        setIsStatusModalOpen(false);
        showToast(getLocalizedApiErrorMessage(err, t));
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
            timestamp: formatTime(new Date(), { language, hour: 'numeric', minute: '2-digit' }),
          },
          ...(prev.activityLog || task.activityLog || []),
        ],
      }));
    }

    setIsStatusModalOpen(false);
    showToast(t('activeTask.states.statusUpdatedToast', { status: statusLabel }));
  };

  const handleRetry = () => {
    if (onRetry) return onRetry();
    const refetches = [tasksQuery.refetch()];
    if (liveTaskId) {
      refetches.push(taskDetailQuery.refetch(), taskStepsQuery.refetch());
    }
    return Promise.all(refetches);
  };

  const taskTitle = task?.title || '';
  const clientName = task?.clientName || '';
  const slotLabel = task?.slotLabel || '—';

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
        {/* Feedback Toast Banner */}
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
                  onClick={handleRetry}
                >
                  {t('activeTask.states.tryAgain')}
                </Button>
              </div>
            )}
          </section>
        ) : !task ? (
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
                  steps={taskSteps}
                  progressPercent={progressPercent}
                  completedStepsCount={completedStepsCount}
                  onToggleStep={handleToggleStep}
                  onOpenCompletionPage={openCompletion}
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

      {task && isStatusModalOpen && (
        <UpdateStatusModal
          currentStatus={task.status}
          statusOptions={TASK_STATUS_OPTIONS}
          onClose={() => setIsStatusModalOpen(false)}
          onSaveStatus={handleSaveStatus}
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
