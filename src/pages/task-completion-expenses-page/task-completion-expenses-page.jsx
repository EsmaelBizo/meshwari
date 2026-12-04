import { AlertCircle, ClipboardX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import MascotLoader from '../../components/shared/mascot-loader/mascot-loader';
import Reveal from '../../components/shared/reveal';
import Button from '../../components/ui/button';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import SubmissionReviewModal from './components/submission-review-modal';
import { useTaskCompletion } from './hooks/use-task-completion';
import AssistantWorkspaceHeader from './sections/assistant-workspace-header/assistant-workspace-header';
import CompletionChecklistSection from './sections/completion-checklist-section/completion-checklist-section';
import CompletionNotesSection from './sections/completion-notes-section/completion-notes-section';
import ExpensesReceiptsSection from './sections/expenses-receipts-section/expenses-receipts-section';
import ProofUploadSection from './sections/proof-upload-section/proof-upload-section';
import TaskStatusBanner from './sections/task-status-banner/task-status-banner';

/**
 * TaskCompletionExpensesPage — Assistant workflow for confirming completed errand steps,
 * uploading proof of completion, logging reimbursable expenses with receipts,
 * and submitting the task for client review.
 */
export function TaskCompletionExpensesPage({ showHeader = true, onNavigate }) {
  const { t } = useTranslation(['dashboard', 'common']);
  const {
    isLoading,
    error,
    refetch,
    taskSummary,
    isSubmitted,
    submittedAt,
    steps,
    completedStepsCount,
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
    handleSelectReceiptFile,
    clearPendingReceipt,
    addExpense,
    removeExpense,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    submissionError,
    isReviewModalOpen,
    requestSubmitReview,
    closeReviewModal,
    confirmDemoSubmission,
    reopenForEditing,
  } = useTaskCompletion();

  return (
    <div className="min-h-screen bg-[var(--meshwari-paper)] text-[var(--meshwari-pine)]">
      {showHeader && (
        <AssistantWorkspaceHeader
          notifications={notifications}
          unreadCount={unreadNotificationsCount}
          onMarkAllRead={markAllNotificationsRead}
          activeNavId="completion-expenses"
          onNavigate={onNavigate}
        />
      )}

      <main className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        {/* Page Heading */}
        <header className="mb-6">
          <h1 className="msw-page-title text-2xl sm:text-[30px] lg:text-[32px] font-extrabold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--meshwari-pine)]">
            {t('taskCompletion.page.title')}
          </h1>
          <p className="mt-1.5 text-sm sm:text-[15px] text-[var(--meshwari-ink-soft)]">
            {t('taskCompletion.page.subtitle')}
          </p>
        </header>

        {isLoading ? (
          <div className="py-12">
            <MascotLoader
              isLoading
              size="large"
              message={t('common:states.loading', { defaultValue: 'Loading...' })}
            />
          </div>
        ) : error ? (
          <section
            role="alert"
            className="mx-auto max-w-lg rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]"
          >
            <AlertCircle className="mx-auto h-10 w-10 text-[var(--color-error)]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
              {getLocalizedApiErrorMessage(error, t)}
            </p>
            <Button type="button" variant="primary" size="sm" onClick={refetch} className="mt-5">
              {t('common:actions.retry', { defaultValue: 'Retry' })}
            </Button>
          </section>
        ) : !taskSummary ? (
          <section className="mx-auto max-w-lg rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <ClipboardX className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-[var(--color-text-primary)]">
              {t('activeTask.states.emptyTitle')}
            </h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              {t('activeTask.states.emptyDescription')}
            </p>
            {onNavigate && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => onNavigate('dashboard')}
                className="mt-5"
              >
                {t('common:nav.dashboard', { defaultValue: 'Dashboard' })}
              </Button>
            )}
          </section>
        ) : (
          <>
            {/* Task Status Overview Banner */}
            <Reveal delay={0}>
              <TaskStatusBanner
                taskCode={taskSummary.taskCode}
                isSubmitted={isSubmitted}
                submittedAt={submittedAt}
                onReopenForEditing={reopenForEditing}
              />
            </Reveal>

            {/* Main 2-Column Responsive Workspace Grid */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Start Column: Steps, Proof Photo & Completion Notes */}
              <Reveal delay={1} className="lg:col-span-6">
                <div className="space-y-6 rounded-2xl border border-[var(--meshwari-border)]/75 bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]">
                  <CompletionChecklistSection
                    steps={steps}
                    completedCount={completedStepsCount}
                    onToggleStep={toggleStep}
                    disabled={isSubmitted}
                  />

                  <div className="border-t border-[var(--meshwari-mint)] pt-6">
                    <ProofUploadSection
                      proofPhoto={proofPhoto}
                      error={proofError}
                      onSelectFile={handleSelectProofFile}
                      onUseSample={useSampleProofPhoto}
                      onRemovePhoto={removeProofPhoto}
                      disabled={isSubmitted}
                    />
                  </div>

                  <div className="border-t border-[var(--meshwari-mint)] pt-6">
                    <CompletionNotesSection
                      notes={notes}
                      onChangeNotes={updateNotes}
                      onAppendQuickNote={appendQuickNote}
                      disabled={isSubmitted}
                    />
                  </div>
                </div>
              </Reveal>

              {/* End Column: Expenses & Receipts + Primary Submission CTA */}
              <Reveal delay={2} className="lg:col-span-6">
                <div className="rounded-2xl border border-[var(--meshwari-border)]/75 bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]">
                  <ExpensesReceiptsSection
                    expenses={expenses}
                    totalExpenses={totalExpenses}
                    expenseDescription={expenseDescription}
                    onChangeDescription={setExpenseDescription}
                    expenseAmount={expenseAmount}
                    onChangeAmount={setExpenseAmount}
                    pendingReceipt={pendingReceipt}
                    expenseError={expenseError}
                    onSelectReceipt={handleSelectReceiptFile}
                    onClearReceipt={clearPendingReceipt}
                    onAddExpense={addExpense}
                    onRemoveExpense={removeExpense}
                    completedStepsCount={completedStepsCount}
                    totalStepsCount={steps.length}
                    hasProofPhoto={Boolean(proofPhoto)}
                    isSubmitted={isSubmitted}
                    submissionError={submissionError}
                    onRequestSubmit={requestSubmitReview}
                  />
                </div>
              </Reveal>
            </div>
          </>
        )}
      </main>

      {taskSummary && (
        <SubmissionReviewModal
          isOpen={isReviewModalOpen}
          taskCode={taskSummary.taskCode}
          completedStepsCount={completedStepsCount}
          totalStepsCount={steps.length}
          proofPhoto={proofPhoto}
          notes={notes}
          expenses={expenses}
          totalExpenses={totalExpenses}
          onClose={closeReviewModal}
          onConfirm={confirmDemoSubmission}
        />
      )}
    </div>
  );
}

export default TaskCompletionExpensesPage;
