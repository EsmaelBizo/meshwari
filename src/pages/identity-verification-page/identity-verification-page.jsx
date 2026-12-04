import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, CircleAlert, Info, X } from 'lucide-react';
import Button from '../../components/ui/button';
import DocumentTypeSelector from './components/document-type-selector';
import DocumentUploadZone from './components/document-upload-zone';
import OnboardingHeader from '../../components/shared/onboarding-header';
import OnboardingProgressBar from '../../components/shared/onboarding-step-bar';
import VerificationGuidelines from './components/verification-guidelines';
import VerificationHelpModal from './components/verification-help-modal';
import {
  DOCUMENT_TYPES,
  ONBOARDING_PROGRESS,
  VERIFICATION_GUIDELINES,
} from './data/identity-verification-data';
import { useIdentityVerification } from './hooks/use-identity-verification';

/**
 * IdentityVerificationPage
 *
 * Step 3 of 6 in the Meshwari Assistant Onboarding flow.
 * Allows prospective assistants to select an ID type and stage their
 * document front, back (when required), and verification selfie locally.
 *
 * Designed as an isolated, backend-free React page ready to be placed under
 * `src/pages/identity-verification-page/` without modifying global files.
 */
export function IdentityVerificationPage({ onBack, onContinue } = {}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const {
    activeDocumentType,
    documentTypeId,
    files,
    errors,
    statusNotice,
    completedRequiredCount,
    requiredCount,
    isHelpOpen,
    setIsHelpOpen,
    handleDocumentTypeChange,
    handleSelectFile,
    handleRemoveFile,
    handleContinue,
    handleBack,
    dismissNotice,
  } = useIdentityVerification({ onContinue });

  const activeDocKey = `identityVerification.documentTypes.${activeDocumentType.id}`;

  const resolvedNoticeMessage = (() => {
    if (!statusNotice) return '';
    if (statusNotice.step) {
      return t(statusNotice.key, {
        step: statusNotice.step,
        stepTitle: t(`common:onboardingBar.steps.${statusNotice.step}`),
      });
    }
    return t(statusNotice.key);
  })();

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <OnboardingHeader onOpenHelp={() => setIsHelpOpen(true)} />

      <OnboardingProgressBar
        currentStep={ONBOARDING_PROGRESS.currentStep}
        totalSteps={ONBOARDING_PROGRESS.totalSteps}
      />

      <main className="mx-auto w-full max-w-[1200px] px-4 pb-10 pt-5 sm:px-6 sm:pb-12 sm:pt-6 lg:px-8 lg:pt-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10">
          {/* Left column: Hero heading, context copy, and desktop guidelines */}
          <div className="meshwari-rise-in lg:col-span-5">
            <h1 className="msw-display-title text-3xl font-extrabold leading-[var(--leading-display)] tracking-[var(--tracking-display)] sm:text-4xl lg:text-[52px]">
              <span className="block text-[var(--color-primary-text)]">
                {t('identityVerification.hero.titleLine1')}
              </span>
              <span className="block text-[var(--color-accent-text)]">
                {t('identityVerification.hero.titleLine2')}
              </span>
            </h1>

            <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-[var(--color-text-secondary)] sm:mt-5 sm:text-[17px]">
              {t('identityVerification.hero.subtitle')}
            </p>

            {/* Desktop placement matches Figma left column */}
            <div className="mt-8 hidden lg:block">
              <VerificationGuidelines items={VERIFICATION_GUIDELINES} />
            </div>
          </div>

          {/* Right column: Elevated upload form card */}
          <div className="meshwari-rise-in-delayed lg:col-span-7">
            <form
              onSubmit={handleContinue}
              noValidate
              aria-label={t('identityVerification.form.ariaLabel')}
              className="rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[0_10px_35px_-8px_rgba(0,60,57,0.08)] sm:p-7 lg:p-9"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[var(--color-text-primary)] sm:text-lg">
                  {t('identityVerification.form.heading')}
                </h2>
                <span className="rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary-text)]">
                  {t('identityVerification.form.requiredCount', {
                    completed: completedRequiredCount,
                    total: requiredCount,
                  })}
                </span>
              </div>

              <DocumentTypeSelector
                options={DOCUMENT_TYPES}
                selectedId={documentTypeId}
                onChange={handleDocumentTypeChange}
              />

              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DocumentUploadZone
                    label={t(`${activeDocKey}.frontLabel`)}
                    hint={t(`${activeDocKey}.frontHint`)}
                    fileEntry={files.front}
                    error={errors.front}
                    required
                    onSelectFile={(file) => handleSelectFile('front', file)}
                    onRemoveFile={() => handleRemoveFile('front')}
                  />

                  <DocumentUploadZone
                    label={t(`${activeDocKey}.backLabel`)}
                    hint={t(`${activeDocKey}.backHint`)}
                    fileEntry={files.back}
                    error={errors.back}
                    required={activeDocumentType.requiresBack}
                    isOptionalNote={!activeDocumentType.requiresBack}
                    onSelectFile={(file) => handleSelectFile('back', file)}
                    onRemoveFile={() => handleRemoveFile('back')}
                  />
                </div>

                <DocumentUploadZone
                  label={t('identityVerification.form.selfieLabel')}
                  hint={t('identityVerification.form.selfieHint')}
                  fileEntry={files.selfie}
                  error={errors.selfie}
                  required
                  variant="selfie"
                  onSelectFile={(file) => handleSelectFile('selfie', file)}
                  onRemoveFile={() => handleRemoveFile('selfie')}
                />
              </div>

              {statusNotice ? (
                <div
                  role={statusNotice.type === 'error' ? 'alert' : 'status'}
                  className={`mt-5 flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-sm ${
                    statusNotice.type === 'error'
                      ? 'border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error)]'
                      : 'border-[var(--color-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {statusNotice.type === 'error' ? (
                      <CircleAlert
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Info
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{resolvedNoticeMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={dismissNotice}
                    aria-label={t('identityVerification.form.dismissAria')}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : null}

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[var(--color-divider)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={onBack || handleBack}
                  className="group w-full rounded-full sm:w-auto sm:min-w-[120px]"
                >
                  <ArrowLeft
                    className="h-4 w-4 msw-rtl-flip transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>{t('identityVerification.form.backButton')}</span>
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="group w-full rounded-full sm:w-auto sm:min-w-[148px]"
                >
                  <span>{t('identityVerification.form.continueButton')}</span>
                  <ArrowRight
                    className="h-4 w-4 msw-rtl-flip transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </Button>
              </div>
            </form>
          </div>

          {/* Mobile & tablet placement: guidelines appear cleanly below the upload form */}
          <div className="lg:hidden">
            <VerificationGuidelines items={VERIFICATION_GUIDELINES} />
          </div>
        </div>
      </main>

      <VerificationHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

    </div>
  );
}

export default IdentityVerificationPage;
