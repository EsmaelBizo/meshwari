import { useTranslation } from 'react-i18next';
import Reveal from '../../../../components/shared/reveal';
import { LANDING_SECTIONS } from '../../../../constants/route-name';
import { SERVICES_LIST } from '../../data/landing-page-data';
import ServiceCard from './components/service-card';

export function ServicesSection() {
  const { t } = useTranslation('landing');

  return (
    <section id={LANDING_SECTIONS.SERVICES} className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="msw-display-title text-3xl sm:text-[44px] font-bold leading-[var(--leading-display)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)]">
            {t('services.title')}
            <span className="msw-display-highlight text-[var(--color-primary-text)]">
              {t('services.titleHighlight')}
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            {t('services.subtitle')}
          </p>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {SERVICES_LIST.map((service, index) => (
            <Reveal
              key={service.id}
              delay={index + 1}
              className={service.featured ? 'md:col-span-2' : ''}
            >
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ServicesSection;
