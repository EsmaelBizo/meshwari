import { useTranslation } from 'react-i18next';
import Reveal from '../../../../components/shared/reveal';
import { LANDING_SECTIONS } from '../../../../constants/route-name';
import { HOW_IT_WORKS_STEPS } from '../../data/landing-page-data';
import StepCard from './components/step-card';

export function HowItWorksSection() {
  const { t } = useTranslation('landing');

  return (
    <section
      id={LANDING_SECTIONS.HOW_IT_WORKS}
      className="py-12 sm:py-16 bg-gradient-to-b from-transparent via-[var(--color-background-secondary)] to-transparent"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="msw-display-title text-3xl sm:text-[44px] font-bold leading-[var(--leading-display)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)]">
            {t('howItWorks.title')}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            {t('howItWorks.subtitle')}
          </p>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <Reveal key={step.id} delay={step.delay} className="h-full">
              <StepCard step={step} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
