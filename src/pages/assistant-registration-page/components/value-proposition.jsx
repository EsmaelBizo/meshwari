import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, DollarSign } from 'lucide-react';
import Reveal from '../../../components/shared/reveal';
import { BENEFIT_HIGHLIGHTS } from '../data/registration-content';

const ICON_MAP = {
  clock: Clock,
  'check-circle': CheckCircle2,
  'dollar-sign': DollarSign,
};

export function ValuePropositionIntro() {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <div className="max-w-[540px]">
      <h1 className="msw-display-title text-[2.125rem] font-bold leading-[var(--leading-display)] tracking-[var(--tracking-display)] sm:text-[2.75rem] lg:text-[3.5rem]">
        <span className="block text-[var(--color-primary-text)]">
          {t('registration.hero.titleLine1')}
        </span>
        <span className="msw-display-highlight text-[var(--meshwari-lime)]">
          {t('registration.hero.titleLine2')}
        </span>
      </h1>

      <p className="mt-4 text-[15px] leading-relaxed text-[var(--meshwari-ink-soft)] sm:mt-5 sm:text-base lg:text-[17px]">
        {t('registration.hero.subtitle')}
      </p>
    </div>
  );
}

export function BenefitCards({ className = '' }) {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <section
      aria-label={t('registration.benefits.ariaLabel')}
      className={['grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:gap-4', className]
        .filter(Boolean)
        .join(' ')}
    >
      {BENEFIT_HIGHLIGHTS.map((item, index) => {
        const Icon = ICON_MAP[item.icon] ?? Clock;

        return (
          <Reveal key={item.id} delay={index + 1} className="h-full">
            <article
              className={[
                'meshwari-card-lift flex h-full flex-row items-start gap-3.5 rounded-[22px] border p-4 sm:flex-col sm:gap-0 sm:rounded-[24px] sm:p-5',
                item.surfaceClass,
              ].join(' ')}
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-glass)] text-[var(--color-primary-text)] ring-1 ring-[var(--color-focus-ring)]/10 sm:mb-4 sm:h-8 sm:w-8">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>

              <div className="min-w-0">
                <h2 className="msw-subheading text-[15px] font-semibold leading-[var(--leading-subheading)] text-[var(--meshwari-pine)] sm:text-base">
                  {t(`registration.benefits.${item.id}.title`)}
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--meshwari-ink-muted)]">
                  {t(`registration.benefits.${item.id}.description`)}
                </p>
              </div>
            </article>
          </Reveal>
        );
      })}
    </section>
  );
}
