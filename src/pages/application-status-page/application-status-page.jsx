import { useTranslation } from 'react-i18next';
import { Info, X } from 'lucide-react';
import Reveal from '../../components/shared/reveal';
import Button from '../../components/ui/button';
import { ROUTES } from '../../constants/route-name';
import HelpSupportModal from './components/help-support-modal';
import OnboardingHeader from '../../components/shared/onboarding-header';
import ReviewTimelineCard from './components/review-timeline-card';
import StatusSummaryCard from './components/status-summary-card';
import StepProgressBar from '../../components/shared/onboarding-step-bar';
import { useApplicationStatus } from './hooks/use-application-status';

/**
 * ApplicationStatusPage (Step 6 of 6 — Assistant Application Review Status).
 */
export function ApplicationStatusPage({
  loginPath,
  onBackToLogin,
  homeHref = ROUTES.LANDING,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const {
    progress,
    application,
    timelineSteps,
    isHelpOpen,
    openHelp,
    closeHelp,
    isDetailsExpanded,
    toggleDetails,
    copiedRef,
    copyReferenceId,
    showStandaloneNotice,
    dismissStandaloneNotice,
    handleBackToLogin,
  } = useApplicationStatus({ onBackToLogin });

  return (
    <div className="flex min-h-screen flex-col bg-[var(--meshwari-paper)] text-[var(--meshwari-pine)]">
      <OnboardingHeader onHelpClick={openHelp} homeHref={homeHref} />

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-4 pt-5 pb-10 sm:px-6 sm:pt-6 sm:pb-12 lg:px-8">
        {/* Step 6 of 6 segmented progress indicator */}
        <StepProgressBar
          contained={false}
          currentStep={progress.currentStep}
          totalSteps={progress.totalSteps}
        />

        {/* Hero Heading & Notification Subtitle */}
        <section
          aria-labelledby="application-status-heading"
          className="meshwari-rise-in mt-10 sm:mt-14 lg:mt-20"
        >
          <h1
            id="application-status-heading"
            className="msw-display-title text-[32px] font-bold leading-[var(--leading-display)] tracking-[var(--tracking-display)] sm:text-[44px] lg:text-[52px]"
          >
            <span className="block text-[var(--color-primary-text)]">
              {t('applicationStatus.hero.titleLine1')}
            </span>
            <span className="msw-display-highlight text-[var(--color-accent-text)]">
              {t('applicationStatus.hero.titleLine2')}
            </span>
          </h1>

          <p className="mt-5 max-w-[460px] text-base leading-relaxed text-[var(--meshwari-ink-soft)] sm:mt-6 sm:text-[18px]">
            {t('applicationStatus.hero.notificationNote')}
          </p>
        </section>

        {/* Main Asymmetric Two-Column Status & Timeline Cards */}
        <Reveal
          delay={1}
          className="mt-6 grid grid-cols-1 items-stretch gap-5 sm:mt-7 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <StatusSummaryCard
              referenceId={application.referenceId}
              status={application.status}
              rejectionReason={application.rejectionReason}
              copiedRef={copiedRef}
              onCopyReferenceId={copyReferenceId}
            />
          </div>

          <div className="lg:col-span-7">
            <ReviewTimelineCard
              steps={timelineSteps}
              submittedChecklistIds={application.submittedChecklistIds}
              isDetailsExpanded={isDetailsExpanded}
              onToggleDetails={toggleDetails}
            />
          </div>
        </Reveal>

        {/* Standalone route feedback banner (shown only when no loginPath/onBackToLogin is wired) */}
        {showStandaloneNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-start justify-between gap-3 rounded-2xl border border-[var(--meshwari-teal)]/20 bg-[var(--meshwari-mist)] px-4 py-3 text-sm text-[var(--color-primary-text)]"
          >
            <div className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
              <p>{t('applicationStatus.actions.standaloneNotice')}</p>
            </div>
            <button
              type="button"
              onClick={dismissStandaloneNotice}
              aria-label={t('applicationStatus.actions.dismissAria')}
              className="cursor-pointer rounded-lg p-1 text-[var(--color-primary-text)]/70 transition-colors hover:bg-[var(--color-surface-glass)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Bottom Primary CTA Row */}
        <div className="mt-8 flex justify-end sm:mt-9">
          <Button
            variant="primary"
            size="lg"
            to={loginPath}
            onClick={loginPath ? undefined : handleBackToLogin}
            className="w-full rounded-full px-8 sm:w-auto sm:min-w-[180px]"
          >
            {t('applicationStatus.actions.backToLogin')}
          </Button>
        </div>
      </main>

      <HelpSupportModal
        isOpen={isHelpOpen}
        onClose={closeHelp}
        referenceId={application.referenceId}
        copiedRef={copiedRef}
        onCopyReferenceId={copyReferenceId}
      />
    </div>
  );
}

export default ApplicationStatusPage;
