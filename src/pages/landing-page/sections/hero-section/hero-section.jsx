import { ArrowDown, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/ui/button';
import StatusDot from '../../../../components/ui/status-dot';
import { LANDING_ANCHORS, LANDING_SECTIONS, ROUTES } from '../../../../constants/route-name';
import { HERO_STATS } from '../../data/landing-page-data';
import LiveTaskCard from './components/live-task-card';

export function HeroSection() {
  const { t } = useTranslation('landing');

  return (
    <section
      id={LANDING_SECTIONS.HOME}
      className="relative isolate overflow-hidden py-10 sm:py-14 lg:py-16"
    >
      {/* Subtle ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-48 top-6 -z-10 h-[420px] w-[420px] rounded-full bg-[var(--color-ambient-wash)] blur-3xl"
      />
      {/* Decorative dark pine curved arc peeking on the end edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:block absolute -end-40 bottom-8 -z-10 h-64 w-64 rounded-full bg-[var(--color-brand-surface)] opacity-90"
      />

      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Start copy column */}
        <div className="meshwari-rise-in text-center lg:col-span-6 lg:text-start">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)] shadow-[var(--shadow-xs)]">
            <StatusDot size="sm" />
            <span>{t('hero.badge')}</span>
          </div>

          <h1 className="mt-6 msw-hero-title text-[44px] sm:text-[56px] lg:text-[64px] font-bold leading-[var(--leading-hero)] tracking-[var(--tracking-hero)] text-[var(--color-text-primary)]">
            {t('hero.titleLine1')}
            <br />
            {t('hero.titleLine2')}
            <span className="msw-display-highlight text-[var(--color-accent-text)] dark:text-[var(--color-accent)]">
              {t('hero.titleHighlight')}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-[470px] text-base leading-relaxed text-[var(--color-text-secondary)] lg:mx-0">
            {t('hero.subtitle')}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <Button to={ROUTES.CUSTOMER_DASHBOARD} variant="primary" size="lg">
              <span>{t('hero.primaryCta')}</span>
              <ArrowRight
                className="h-4 w-4 text-[var(--color-accent)] transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 msw-rtl-flip"
                aria-hidden="true"
              />
            </Button>

            <Button href={LANDING_ANCHORS.HOW_IT_WORKS} variant="outline" size="lg">
              <span>{t('hero.secondaryCta')}</span>
              <ArrowDown
                className="h-4 w-4 text-[var(--color-accent-text)] dark:text-[var(--color-accent)] transition-transform duration-200 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </Button>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 sm:gap-8 max-w-md mx-auto lg:mx-0">
            {HERO_STATS.map((stat) => (
              <div key={stat.id}>
                <dt className="font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
                  {t(`hero.stats.${stat.id}.value`)}
                </dt>
                <dd className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  {t(`hero.stats.${stat.id}.label`)}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* End live preview card */}
        <div className="lg:col-span-6">
          <LiveTaskCard />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
