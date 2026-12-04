import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Info, X } from 'lucide-react';
import HelpModal from './components/help-modal';
import OnboardingHeader from '../../components/shared/onboarding-header';
import OnboardingProgress from '../../components/shared/onboarding-step-bar';
import PersonalInfoForm from './components/personal-info-form';
import ProfileTipCard from './components/profile-tip-card';
import { CURRENT_STEP_NUMBER } from './data/personal-info-config';
import { usePersonalInfoForm } from './hooks/use-personal-info-form';

/**
 * AssistantPersonalInfoPage (Step 2 of 6 in Meshwari Assistant Onboarding).
 * Standalone, responsive page component ready for integration under src/pages/assistant-personal-info-page/.
 *
 * Optional callbacks (`onContinue`, `onBack`) allow a parent onboarding container
 * to hook into step navigation later without modifying internal form logic.
 */
export function AssistantPersonalInfoPage({ onContinue, onBack } = {}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const {
    values,
    errors,
    errorCount,
    photoPreviewUrl,
    maxBirthDate,
    minBirthDate,
    isSubmitting,
    showBackNotice,
    handleFieldChange,
    handleFieldBlur,
    handlePhotoSelect,
    handlePhotoRemove,
    handleSubmit,
    handleBack,
    dismissBackNotice,
  } = usePersonalInfoForm({ onContinue, onBack });

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <OnboardingHeader onOpenHelp={() => setIsHelpOpen(true)} />

      <OnboardingProgress currentStep={CURRENT_STEP_NUMBER} />

      <main className="mx-auto w-full max-w-[1200px] px-4 pt-5 pb-10 sm:px-6 sm:pt-6 sm:pb-12 lg:px-8 lg:pt-8 lg:pb-12">
        {showBackNotice && (
          <div
            role="status"
            className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] px-4 py-3 text-xs text-[var(--color-text-primary)] sm:text-sm"
          >
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
              <p className="leading-relaxed">{t('personalInfo.notices.backNotice')}</p>
            </div>
            <button
              type="button"
              onClick={dismissBackNotice}
              aria-label={t('personalInfo.notices.dismissAria')}
              className="rounded-full p-1 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10">
          {/* Left column: Headline, privacy assurance, and Profile Tip */}
          <div className="meshwari-rise-in lg:sticky lg:top-[116px] lg:col-span-5">
            <h1 className="msw-display-title text-[34px] font-extrabold leading-[var(--leading-display)] tracking-[var(--tracking-display)] text-[var(--color-primary-text)] sm:text-[44px] lg:text-[52px]">
              {t('personalInfo.hero.titleLine1')}{' '}
              <span className="msw-display-highlight text-[var(--color-accent-text)]">
                {t('personalInfo.hero.titleLine2')}
              </span>
            </h1>

            <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:mt-5 sm:text-base lg:text-[17px]">
              {t('personalInfo.hero.subtitle')}
            </p>

            <ProfileTipCard className="mt-6 max-w-[440px] sm:mt-8" />
          </div>

          {/* Right column: Elevated personal info form card or standalone preview */}
          <div className="w-full lg:col-span-7 lg:ms-auto lg:max-w-[640px]">
            <PersonalInfoForm
              values={values}
              errors={errors}
              errorCount={errorCount}
              photoPreviewUrl={photoPreviewUrl}
              maxBirthDate={maxBirthDate}
              minBirthDate={minBirthDate}
              isSubmitting={isSubmitting}
              onFieldChange={handleFieldChange}
              onFieldBlur={handleFieldBlur}
              onPhotoSelect={handlePhotoSelect}
              onPhotoRemove={handlePhotoRemove}
              onSubmit={handleSubmit}
              onBack={handleBack}
            />
          </div>
        </div>
      </main>

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}

export default AssistantPersonalInfoPage;
