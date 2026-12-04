import { useTranslation } from 'react-i18next';
import { AlertCircle, Info, X } from 'lucide-react';
import Reveal from '../../components/shared/reveal';
import {
  ALL_SERVICES,
  CATEGORY_SERVICES,
  EXPERIENCE_LEVELS,
  HELP_FAQ_IDS,
  ONBOARDING_STEP_META,
} from './data/services-setup-data';
import { useServicesSetupForm } from './hooks/use-services-setup-form';
import { OnboardingHeader } from '../../components/shared/onboarding-header';
import { OnboardingStepBar as StepProgressBar } from '../../components/shared/onboarding-step-bar';
import { ServiceOptionCard } from './components/service-option-card';
import { CustomServicesCard } from './components/custom-services-card';
import { ExperienceSelectCard } from './components/experience-select-card';
import { OnboardingFooterActions } from './components/onboarding-footer-actions';
import { HelpModal } from './components/help-modal';

/**
 * AssistantServicesSetupPage — Step 4 of 6 ("Services & skills") in Meshwari's
 * Assistant Onboarding flow.
 *
 * Intentionally standalone (not wrapped in PublicLayout) so onboarding stays
 * distraction-free and matches the focused header/footer flow in the Figma design.
 */
export function AssistantServicesSetupPage({ onBack, onContinue } = {}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const {
    selectedServiceIds,
    customServices,
    customServiceInput,
    experienceLevel,
    allServicesSelected,
    validationErrorKey,
    apiError,
    showBackNotice,
    isHelpOpen,
    toggleService,
    selectAllServices,
    clearServices,
    setCustomServiceInput,
    addCustomService,
    removeCustomService,
    handleExperienceChange,
    handleContinue,
    handleBack,
    openHelp,
    closeHelp,
    dismissBackNotice,
  } = useServicesSetupForm({ onContinue });

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)] flex flex-col">
      <OnboardingHeader onOpenHelp={openHelp} />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-5 pb-10 sm:px-6 sm:pt-6 sm:pb-12 lg:px-8 lg:pt-6 lg:pb-12">
        <StepProgressBar
          contained={false}
          currentStep={ONBOARDING_STEP_META.currentStep}
          totalSteps={ONBOARDING_STEP_META.totalSteps}
        />

        <Reveal className="mt-7 sm:mt-9 lg:mt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="msw-display-title text-[30px] font-bold leading-[var(--leading-display)] tracking-[var(--tracking-display)] sm:text-[40px] lg:text-[48px]">
                <span className="block text-[var(--color-primary-text)]">
                  {t('servicesSetup.hero.titleLine1')}
                </span>
                <span className="block text-[var(--color-accent-text)]">
                  {t('servicesSetup.hero.titleLine2')}
                </span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                {t('servicesSetup.hero.subtitle')}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <span
                aria-live="polite"
                className="inline-flex items-center whitespace-nowrap rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary-text)]"
              >
                {t('servicesSetup.hero.selectedCount', {
                  selected: selectedServiceIds.length,
                  total: ALL_SERVICES.length,
                })}
              </span>

              <button
                type="button"
                onClick={allServicesSelected ? clearServices : selectAllServices}
                className="inline-flex min-h-[36px] items-center whitespace-nowrap rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-background-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
              >
                {allServicesSelected
                  ? t('servicesSetup.hero.clearAll')
                  : t('servicesSetup.hero.selectAll')}
              </button>
            </div>
          </div>
        </Reveal>

        {(validationErrorKey || apiError) && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-3 text-sm text-[var(--color-error)]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-error)]"
              aria-hidden="true"
            />
            <p>{apiError || t(validationErrorKey)}</p>
          </div>
        )}

        {showBackNotice && (
          <div
            role="status"
            className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] px-4 py-3 text-xs sm:text-sm text-[var(--color-primary-text)]"
          >
            <div className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
              <p>{t('servicesSetup.validation.backNotice')}</p>
            </div>
            <button
              type="button"
              onClick={dismissBackNotice}
              aria-label={t('servicesSetup.validation.dismissAria')}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--color-primary-text)] hover:bg-[var(--color-primary)]/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <Reveal delay={1} className="mt-7 sm:mt-8">
          <section aria-labelledby="services-category-heading">
            <h2
              id="services-category-heading"
              className="mb-3.5 font-display text-[18px] sm:text-[20px] font-bold text-[var(--color-text-primary)]"
            >
              {t('servicesSetup.services.categoryHeading')}
            </h2>

            {/* Category cards (2 columns on sm+, matching the SVG design) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {CATEGORY_SERVICES.map((service) => (
                <ServiceOptionCard
                  key={service.id}
                  service={service}
                  isSelected={selectedServiceIds.includes(service.id)}
                  onToggle={toggleService}
                />
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal delay={2} className="mt-4 sm:mt-5">
          <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <CustomServicesCard
                value={customServiceInput}
                customServices={customServices}
                onInputChange={setCustomServiceInput}
                onAddService={addCustomService}
                onRemoveService={removeCustomService}
              />
            </div>

            <div className="lg:col-span-4">
              <ExperienceSelectCard
                experienceLevels={EXPERIENCE_LEVELS}
                value={experienceLevel}
                onChange={handleExperienceChange}
              />
            </div>
          </div>
        </Reveal>

        <OnboardingFooterActions
          selectedCount={selectedServiceIds.length}
          onBack={onBack || handleBack}
          onContinue={handleContinue}
        />
      </main>

      <HelpModal
        isOpen={isHelpOpen}
        onClose={closeHelp}
        faqIds={HELP_FAQ_IDS}
      />

    </div>
  );
}

export default AssistantServicesSetupPage;
