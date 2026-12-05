import { useTranslation } from 'react-i18next';
import { CheckCircle2, Info, X } from 'lucide-react';
import { getPersonDisplayName, getShortName, getUserInitials } from '../../components/auth/auth-navigation';
import { useAssistantDashboard } from './hooks/use-assistant-dashboard';
import { DashboardHeader } from './components/dashboard-header';
import { KpiSummaryGrid } from './components/kpi-summary-grid';
import { AvailableOffersList } from './components/available-offers-list';
import { OfferDetailPanel } from './components/offer-detail-panel';
import { AvailabilityStatusCard } from './components/availability-status-card';

/**
 * AssistantDashboard — Meshwari Assistant Workspace
 * Standalone, responsive React interface adhering to Meshwari's visual identity
 * and CONTRIBUTING.md architecture conventions.
 */
export function AssistantDashboard({ showHeader = true, onOpenActiveTask } = {}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const {
    activeNav,
    setActiveNav,
    profile,
    filteredOffers,
    selectedOffer,
    setSelectedOfferId,
    filterCategory,
    setFilterCategory,
    isAvailable,
    setIsAvailable,
    metrics,
    feedbackBanner,
    dismissFeedback,
    handleAcceptOffer,
    handleDeclineOffer,
  } = useAssistantDashboard();

  const profileName = getPersonDisplayName(
    profile,
    t('common:roles.assistant', { defaultValue: 'Assistant' })
  );
  const firstName = profileName.trim().split(/\s+/)[0];
  const profileDisplay = {
    displayName: getShortName(profileName),
    initials: getUserInitials(profileName),
    assistantProfile: profile?.assistantProfile || {},
  };

  return (
    <div id="dashboard-top" className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showHeader && (
        <DashboardHeader
          activeNav={activeNav}
          onSelectNav={setActiveNav}
          profile={profileDisplay}
        />
      )}

      <main className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        {/* Greeting Header */}
        <section className="meshwari-rise-in mb-7 sm:mb-8">
          <h1 className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)] sm:text-3xl lg:text-[34px]">
            {t('assistantDashboard.greeting.title', { name: firstName })}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-text-secondary)] sm:text-base">
            {t('assistantDashboard.greeting.subtitle')}
          </p>
        </section>

        {/* Local interaction feedback banner */}
        {feedbackBanner && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
              feedbackBanner.type === 'success'
                ? 'border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)] text-[var(--color-text-primary)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              {feedbackBanner.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
              )}
              <span>{feedbackBanner.message}</span>
              {feedbackBanner.type === 'success' && onOpenActiveTask ? (
                <button
                  type="button"
                  onClick={onOpenActiveTask}
                  className="ms-2 inline-flex shrink-0 items-center rounded-lg bg-[var(--color-primary)] px-3 py-1 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
                >
                  {t('assistantDashboard.greeting.openActiveTask')}
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={dismissFeedback}
              aria-label={t('assistantDashboard.greeting.dismissAria')}
              className="cursor-pointer rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-black/5 hover:text-[var(--color-text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* 4-Card KPI Summary */}
        <KpiSummaryGrid metrics={metrics} />

        {/* Main 2-Column Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <AvailableOffersList
              offers={filteredOffers}
              selectedOfferId={selectedOffer?.id ?? null}
              onSelectOffer={setSelectedOfferId}
              filterCategory={filterCategory}
              onChangeFilter={setFilterCategory}
            />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <OfferDetailPanel
              offer={selectedOffer}
              onAccept={handleAcceptOffer}
              onDecline={handleDeclineOffer}
            />
            <AvailabilityStatusCard
              isAvailable={isAvailable}
              onToggleAvailability={setIsAvailable}
              assistantProfile={profileDisplay.assistantProfile}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default AssistantDashboard;
