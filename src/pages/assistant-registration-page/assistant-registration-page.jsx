import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import OnboardingHeader from '../../components/shared/onboarding-header';
import StepProgressBar from '../../components/shared/onboarding-step-bar';
import {
  BenefitCards,
  ValuePropositionIntro,
} from './components/value-proposition';
import RegistrationFormCard from './components/registration-form-card';
import InfoModal from './components/info-modal';
import {
  CURRENT_STEP,
  HELP_TOPIC_IDS,
  LEGAL_DOC_SECTIONS,
} from './data/registration-content';
import { useRegistrationForm } from './hooks/use-registration-form';

export function AssistantRegistration({ onContinue } = {}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const [activeModal, setActiveModal] = useState(null);
  const {
    values,
    touched,
    errors,
    passwordStrength,
    isSubmitting,
    submitFeedback,
    handleChange,
    handleBlur,
    handleSubmit,
    dismissFeedback,
  } = useRegistrationForm({ onContinue });

  const legalDocType =
    activeModal === 'terms' || activeModal === 'privacy' ? activeModal : null;
  const legalSectionIds = legalDocType ? LEGAL_DOC_SECTIONS[legalDocType] : [];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--meshwari-paper)] text-[var(--meshwari-pine)]">
      <OnboardingHeader onOpenHelp={() => setActiveModal('help')} />

      <StepProgressBar currentStep={CURRENT_STEP} />

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 items-start px-4 pt-5 pb-10 sm:px-6 sm:pt-6 sm:pb-12 lg:items-center lg:px-8 lg:pt-8 lg:pb-12">
        <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10">
          {/* Left top: Value proposition headline & subtitle */}
          <div className="meshwari-rise-in lg:col-span-6 lg:pt-2">
            <ValuePropositionIntro />
          </div>

          {/* Right column on desktop; placed right after intro on mobile for faster form access */}
          <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
            <RegistrationFormCard
              values={values}
              touched={touched}
              errors={errors}
              passwordStrength={passwordStrength}
              isSubmitting={isSubmitting}
              submitFeedback={submitFeedback}
              onChange={handleChange}
              onBlur={handleBlur}
              onSubmit={handleSubmit}
              onOpenLegal={(docType) => setActiveModal(docType)}
              onDismissFeedback={dismissFeedback}
            />
          </div>

          {/* Left bottom on desktop; beneath form card on mobile */}
          <div className="meshwari-rise-in-delayed lg:col-span-6 lg:self-end">
            <BenefitCards />
          </div>
        </div>
      </main>

      {/* Need Help? Modal */}
      <InfoModal
        isOpen={activeModal === 'help'}
        title={t('registration.modals.helpTitle')}
        subtitle={t('registration.modals.helpSubtitle')}
        onClose={() => setActiveModal(null)}
      >
        <div className="space-y-4">
          {HELP_TOPIC_IDS.map((topicId) => (
            <div
              key={topicId}
              className="rounded-2xl border border-[var(--meshwari-mint)] bg-[var(--meshwari-surface)] p-4"
            >
              <h3 className="font-display text-sm font-semibold text-[var(--meshwari-pine)]">
                {t(`registration.modals.helpTopics.${topicId}.question`)}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--meshwari-ink-soft)]">
                {t(`registration.modals.helpTopics.${topicId}.answer`)}
              </p>
            </div>
          ))}
        </div>
      </InfoModal>

      {/* Terms of Service / Privacy Policy Preview Modal */}
      <InfoModal
        isOpen={Boolean(legalDocType)}
        title={legalDocType ? t(`registration.modals.legal.${legalDocType}.title`) : ''}
        subtitle={legalDocType ? t(`registration.modals.legal.${legalDocType}.updated`) : ''}
        onClose={() => setActiveModal(null)}
      >
        {legalDocType ? (
          <div className="space-y-4">
            {legalSectionIds.map((sectionId) => (
              <div key={sectionId}>
                <h3 className="font-display text-sm font-semibold text-[var(--meshwari-pine)]">
                  {t(`registration.modals.legal.${legalDocType}.sections.${sectionId}.heading`)}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--meshwari-ink-soft)]">
                  {t(`registration.modals.legal.${legalDocType}.sections.${sectionId}.body`)}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </InfoModal>
    </div>
  );
}

export default AssistantRegistration;
