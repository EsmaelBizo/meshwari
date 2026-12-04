import { useTranslation } from 'react-i18next';
import Reveal from '../../../../components/shared/reveal';
import { LANDING_SECTIONS } from '../../../../constants/route-name';
import { TRUST_FEATURES } from '../../data/landing-page-data';
import TrustCard from './components/trust-card';

export function TrustSafetySection() {
  const { t } = useTranslation('landing');
  const firstRow = TRUST_FEATURES.filter((item) => item.row === 1);
  const secondRow = TRUST_FEATURES.filter((item) => item.row === 2);

  return (
    <section id={LANDING_SECTIONS.TRUST} className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="msw-display-title text-3xl sm:text-[44px] font-bold leading-[var(--leading-display)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)]">
            {t('trustSafety.title')}
            <span className="msw-display-highlight text-[var(--color-primary-text)]">
              {t('trustSafety.titleHighlight')}
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm sm:text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            {t('trustSafety.subtitle')}
          </p>
        </Reveal>

        {/* Row 1: Asymmetric 7/5 bento split */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-12">
          {firstRow.map((feature, index) => (
            <Reveal
              key={feature.id}
              delay={feature.delay}
              className={index === 0 ? 'md:col-span-7' : 'md:col-span-5'}
            >
              <TrustCard feature={feature} />
            </Reveal>
          ))}
        </div>

        {/* Row 2: 3 equal light trust cards */}
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {secondRow.map((feature) => (
            <Reveal key={feature.id} delay={feature.delay} className="h-full">
              <TrustCard feature={feature} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TrustSafetySection;
