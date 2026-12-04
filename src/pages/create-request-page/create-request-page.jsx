import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  Star,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../components/shared/reveal';
import Button from '../../components/ui/button';
import StatusDot from '../../components/ui/status-dot';
import { useReducedMotion } from '../../hooks/use-reduced-motion';
import { formatCurrency, formatNumber } from '../../i18n/formatters';
import { formatDisplayDate } from './data/create-request-data';
import { useCreateRequestForm } from './hooks/use-create-request-form';
import BudgetPreferencesSection from './sections/budget-preferences-section/budget-preferences-section';
import PageHeader from './sections/page-header/page-header';
import AssistantPickerModal from './sections/request-summary-sidebar/components/assistant-picker-modal';
import AssistantReviewsModal from './sections/request-summary-sidebar/components/assistant-reviews-modal';
import RequestReviewModal from './sections/request-summary-sidebar/components/request-review-modal';
import RequestSummarySidebar from './sections/request-summary-sidebar/request-summary-sidebar';
import ScheduleSection from './sections/schedule-section/schedule-section';
import ShoppingDetailsSection from './sections/shopping-details-section/shopping-details-section';

/**
 * CreateRequestPage — Customer task request creation flow.
 */
export function CreateRequestPage({
  showHeader = true,
  initialAssistantId,
  initialCategoryId,
  initialCategoryTitle,
  initialDraft,
  onBackToProfile,
  onTrackBooking,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const prefersReducedMotion = useReducedMotion();
  const [isAssistantPickerOpen, setIsAssistantPickerOpen] = useState(false);
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false);
  const [localNotice, setLocalNotice] = useState('');

  const {
    formValues,
    availableAssistants,
    assistantsLoading,
    assistantsError,
    refetchAssistants,
    categories,
    categoriesLoading,
    selectedCategory,
    isShoppingCategory,
    isPickupCategory,
    estimatedServiceFee,
    customerSavedAddress,
    selectedAssistant,
    visibleErrors,
    sectionStatus,
    isReviewModalOpen,
    setIsReviewModalOpen,
    isSubmitting,
    submitError,
    submittedRequest,
    setSelectedAssistantId,
    handleFieldChange,
    handleFieldBlur,
    handleFillSampleList,
    handleOpenReview,
    handleConfirmSend,
    handleCreateAnother,
  } = useCreateRequestForm(
    initialAssistantId,
    initialCategoryId,
    initialCategoryTitle,
    initialDraft
  );

  const handleBackAction = () => {
    if (onBackToProfile) {
      onBackToProfile(selectedAssistant);
      return;
    }
    setLocalNotice(
      t('createRequest.backNotice', {
        fullName: selectedAssistant?.fullName || selectedAssistant?.name || '',
      })
    );
  };

  const selectedServiceName =
    selectedCategory?.name ||
    selectedAssistant?.specialty ||
    t('createRequest.sidebar.notSelected');

  const assistantFirstName =
    selectedAssistant?.firstName ||
    t('common:roles.assistant', { defaultValue: 'Assistant' });
  const assistantFullName =
    selectedAssistant?.fullName || selectedAssistant?.name || assistantFirstName;

  const formattedCompletedSections = formatNumber(sectionStatus.completedCount, {
    language: i18n.language,
  });
  const formattedTotalSections = formatNumber(3, { language: i18n.language });
  const hasSelectedRating =
    selectedAssistant?.rating !== null &&
    Number.isFinite(Number(selectedAssistant?.rating));
  const formattedSelectedRating = hasSelectedRating
    ? formatNumber(selectedAssistant.rating, {
        language: i18n.language,
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    : null;

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showHeader && <PageHeader onNavigateNotice={setLocalNotice} />}

      <main className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        {/* Local navigation/feedback banner */}
        {localNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)] px-4 py-3 text-sm text-[var(--color-text-primary)]"
          >
            <span className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
              {localNotice}
            </span>
            <button
              type="button"
              onClick={() => setLocalNotice('')}
              aria-label={t('createRequest.dismissNotice')}
              className="rounded-md p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-glass)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Submission Confirmation State */}
        {submittedRequest ? (
          <section
            aria-labelledby="request-submitted-heading"
            className="mx-auto max-w-2xl rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-[var(--shadow-md)]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary-text)]">
                  <StatusDot size="sm" />
                  <span className="msw-ltr-isolate">
                    {t('createRequest.submitted.referenceBadge', {
                      code: submittedRequest.referenceCode,
                      defaultValue: `Request sent · ${submittedRequest.referenceCode}`,
                    })}
                  </span>
                </span>
                <h1
                  id="request-submitted-heading"
                  className="mt-1 msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]"
                >
                  {t('createRequest.submitted.heading', {
                    firstName: submittedRequest.assistant.firstName,
                  })}
                </h1>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {t('createRequest.submitted.liveDescription', {
                fullName: submittedRequest.assistant.fullName,
                defaultValue: `Your request has been sent to ${submittedRequest.assistant.fullName}. Once accepted, you can follow progress updates and manage expenses in booking tracking.`,
              })}
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-[var(--color-divider)] bg-[var(--meshwari-surface-subtle)] p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">
                  {t('createRequest.submitted.service')}
                </dt>
                <dd className="mt-0.5 font-semibold text-[var(--color-text-primary)]">
                  {submittedRequest.category?.name ||
                    submittedRequest.assistant?.specialty ||
                    t('createRequest.sidebar.notSelected')}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">
                  {t('createRequest.submitted.preferredTiming')}
                </dt>
                <dd className="mt-0.5 font-semibold text-[var(--color-text-primary)]">
                  {t('createRequest.submitted.preferredTimingAt', {
                    date: formatDisplayDate(
                      submittedRequest.values.preferredDate,
                      i18n.language,
                      t('createRequest.sidebar.notSelected')
                    ),
                    time: t(
                      `createRequest.schedule.timeSlots.${submittedRequest.values.preferredStartTime}`,
                      { defaultValue: submittedRequest.values.preferredStartTime }
                    ),
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">
                  {t('createRequest.submitted.deliveryAddress')}
                </dt>
                <dd className="mt-0.5 font-semibold text-[var(--color-text-primary)]">
                  {submittedRequest.values.deliveryAddress}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">
                  {t('createRequest.submitted.estimatedBudget')}
                </dt>
                <dd className="mt-0.5 font-semibold text-[var(--color-primary-text)]">
                  {formatCurrency(submittedRequest.values.estimatedBudget, {
                    language: i18n.language,
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCreateAnother}
                className="w-full sm:w-auto text-[var(--color-text-primary)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {t('createRequest.submitted.createAnother')}
              </Button>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleBackAction}
                  className="w-full sm:w-auto text-[var(--color-text-primary)]"
                >
                  {t('createRequest.submitted.backToProfile')}
                </Button>
                {onTrackBooking && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => onTrackBooking(submittedRequest)}
                    className="w-full sm:w-auto"
                  >
                    {t('createRequest.submitted.trackBooking', {
                      defaultValue: 'Track booking',
                    })}
                  </Button>
                )}
              </div>
            </div>
          </section>
        ) : assistantsLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-sm text-[var(--color-text-muted)]">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>{t('common:states.loading', { defaultValue: 'Loading...' })}</span>
          </div>
        ) : assistantsError ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] p-6 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-[var(--color-error)]" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-[var(--color-error)]">
              {t('common:errors.generic', {
                defaultValue: 'Could not load available assistants right now.',
              })}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetchAssistants()}
              className="mt-4"
            >
              {t('common:actions.retry', { defaultValue: 'Retry' })}
            </Button>
          </div>
        ) : (
          <>
            {/* Page Heading */}
            <header className={prefersReducedMotion ? '' : 'meshwari-rise-in'}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                  <h1 className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)] sm:text-3xl lg:text-[34px]">
                    {selectedAssistant
                      ? t('createRequest.pageTitle', {
                          firstName: assistantFirstName,
                        })
                      : t('createRequest.pageTitleGeneric', {
                          defaultValue: 'Create a task request',
                        })}
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-[15px]">
                    {selectedAssistant
                      ? t('createRequest.pageSubtitle', {
                          firstName: assistantFirstName,
                        })
                      : t('createRequest.pageSubtitleGeneric', {
                          defaultValue:
                            'Select a service, share clear details, and choose your preferred schedule.',
                        })}
                  </p>
                </div>

                {/* Subtle completion progress pill */}
                <div
                  aria-label={t('createRequest.sectionsReady', {
                    completed: formattedCompletedSections,
                    total: formattedTotalSections,
                  })}
                  className="inline-flex w-fit items-center gap-2 self-start rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] sm:self-auto"
                >
                  <StatusDot size="sm" />
                  <span>
                    {t('createRequest.sectionsReady', {
                      completed: formattedCompletedSections,
                      total: formattedTotalSections,
                    })}
                  </span>
                </div>
              </div>

              {/* Compact mobile selected-assistant bar (< lg) */}
              {selectedAssistant && (
                <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-3.5 shadow-[var(--shadow-xs)] lg:hidden">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] font-display text-xs font-bold text-[var(--color-primary-text)]">
                      {selectedAssistant.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[var(--color-text-primary)]">
                        {assistantFullName}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                        {formattedSelectedRating ? (
                          <span className="inline-flex items-center gap-0.5 font-semibold text-[#D97706]">
                            <Star
                              className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]"
                              aria-hidden="true"
                            />
                            {formattedSelectedRating}
                          </span>
                        ) : (
                          <span className="font-semibold text-[var(--color-primary-text)]">
                            {t('findAssistants.card.newBadge', { defaultValue: 'New' })}
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{selectedServiceName}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAssistantPickerOpen(true)}
                    className="shrink-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary-border)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                  >
                    {t('createRequest.change')}
                  </button>
                </div>
              )}
            </header>

            {submitError && !isReviewModalOpen && (
              <div
                role="alert"
                className="mt-5 flex items-center gap-2 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-3 text-sm text-[var(--color-error)]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Main 2-column responsive layout */}
            <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_384px]">
              {/* Start Form Column */}
              <form
                noValidate
                onSubmit={handleOpenReview}
                className="space-y-6"
              >
                <Reveal delay={0}>
                  <ShoppingDetailsSection
                    values={formValues}
                    errors={visibleErrors}
                    isComplete={sectionStatus.section1}
                    categories={categories}
                    categoriesLoading={categoriesLoading}
                    isShoppingCategory={isShoppingCategory}
                    isPickupCategory={isPickupCategory}
                    savedAddress={customerSavedAddress}
                    onChange={handleFieldChange}
                    onBlur={handleFieldBlur}
                    onFillSampleList={handleFillSampleList}
                  />
                </Reveal>

                <Reveal delay={1}>
                  <ScheduleSection
                    values={formValues}
                    errors={visibleErrors}
                    isComplete={sectionStatus.section2}
                    onChange={handleFieldChange}
                    onBlur={handleFieldBlur}
                  />
                </Reveal>

                <Reveal delay={2}>
                  <BudgetPreferencesSection
                    values={formValues}
                    errors={visibleErrors}
                    isComplete={sectionStatus.section3}
                    onChange={handleFieldChange}
                    onBlur={handleFieldBlur}
                    onBackToProfile={handleBackAction}
                  />
                </Reveal>
              </form>

              {/* Sticky Summary Sidebar */}
              <RequestSummarySidebar
                assistant={selectedAssistant}
                selectedCategory={selectedCategory}
                estimatedServiceFee={estimatedServiceFee}
                isShoppingCategory={isShoppingCategory}
                values={formValues}
                onOpenAssistantPicker={() => setIsAssistantPickerOpen(true)}
                onOpenReviews={() => setIsReviewsModalOpen(true)}
              />
            </div>
          </>
        )}
      </main>

      {/* Live Interactive Modals */}
      <AssistantPickerModal
        isOpen={isAssistantPickerOpen}
        assistants={availableAssistants}
        isLoading={assistantsLoading}
        selectedAssistantId={selectedAssistant?.id || ''}
        onSelect={setSelectedAssistantId}
        onClose={() => setIsAssistantPickerOpen(false)}
      />

      <AssistantReviewsModal
        isOpen={isReviewsModalOpen}
        assistant={selectedAssistant}
        onClose={() => setIsReviewsModalOpen(false)}
      />

      <RequestReviewModal
        isOpen={isReviewModalOpen}
        assistant={selectedAssistant}
        selectedCategory={selectedCategory}
        estimatedServiceFee={estimatedServiceFee}
        isShoppingCategory={isShoppingCategory}
        submitError={submitError}
        values={formValues}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmSend}
        onClose={() => setIsReviewModalOpen(false)}
      />
    </div>
  );
}

export default CreateRequestPage;
