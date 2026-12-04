import { BadgeCheck, Footprints, ListChecks, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../../../components/shared/reveal';
import Button from '../../../../components/ui/button';
import StatusDot from '../../../../components/ui/status-dot';
import { LANDING_SECTIONS, ROUTES } from '../../../../constants/route-name';

export function RunnerCtaSection() {
  const { t } = useTranslation('landing');

  return (
    <section
      id={LANDING_SECTIONS.RUNNER}
      className="scroll-mt-20 pb-14 pt-4 sm:pb-16 sm:pt-6"
    >
      <div className="mx-auto max-w-[1000px] px-5 sm:px-8">
        <Reveal>
          <div className="relative isolate flex flex-col items-center justify-center overflow-hidden rounded-[32px] bg-gradient-to-br from-[var(--color-brand-surface-from)] via-[var(--color-brand-surface-via)] to-[var(--color-brand-surface-to)] px-6 py-16 text-center text-white shadow-[var(--shadow-lg)] ring-1 ring-white/10 sm:px-12 sm:py-20">
            {/* Subtle radial glow and concentric decorative rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 start-1/2 -z-10 h-72 w-72 -translate-x-1/2 rtl:translate-x-1/2 rounded-full bg-[#479692]/30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -z-10 h-[420px] w-[420px] rounded-full border border-white/10 shadow-[0_0_0_30px_rgba(255,255,255,0.025),0_0_0_60px_rgba(255,255,255,0.015)]"
            />

            {/* Floating decorative lime-tinted icons */}
            <Footprints
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute start-14 top-14 h-7 w-7 text-[var(--color-accent)]/35"
            />
            <MapPin
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute end-16 top-16 h-7 w-7 text-[var(--color-accent)]/35"
            />
            <BadgeCheck
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute bottom-16 start-20 h-6 w-6 text-[var(--color-accent)]/35"
            />
            <ListChecks
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute bottom-16 end-20 h-6 w-6 text-[var(--color-accent)]/35"
            />

            {/* Breathing orbit dots */}
            <span
              aria-hidden="true"
              className="meshwari-orbit-dot absolute start-[18%] top-[28%] h-1.5 w-1.5"
            />
            <span
              aria-hidden="true"
              className="meshwari-orbit-dot absolute end-[20%] top-[24%] h-1.5 w-1.5"
              style={{ animationDelay: '1.2s' }}
            />
            <span
              aria-hidden="true"
              className="meshwari-orbit-dot absolute bottom-[22%] start-[26%] h-1 w-1"
              style={{ animationDelay: '2s' }}
            />
            <span
              aria-hidden="true"
              className="meshwari-orbit-dot absolute bottom-[20%] end-[24%] h-1.5 w-1.5"
              style={{ animationDelay: '0.6s' }}
            />

            {/* Community pill badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface-elevated)] px-4 py-1.5 text-xs font-medium text-[var(--color-text-primary)] shadow-sm ring-1 ring-white/10">
              <StatusDot size="sm" />
              <span>{t('runnerCta.badge')}</span>
            </div>

            <h2 className="mt-6 msw-display-title text-3xl sm:text-5xl font-bold leading-[var(--leading-display)] tracking-[var(--tracking-hero)] text-white">
              {t('runnerCta.titleLine1')}
              <br />
              {t('runnerCta.titleLine2')}
              <span className="msw-display-highlight text-[var(--color-accent)]">
                {t('runnerCta.titleHighlight')}
              </span>
            </h2>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Button
                to={ROUTES.ASSISTANT_REGISTRATION}
                variant="lime"
                size="lg"
                aria-label={t('runnerCta.joinAriaLabel')}
              >
                <Footprints className="h-4 w-4" aria-hidden="true" />
                <span>{t('runnerCta.joinCta')}</span>
              </Button>

              <Button
                to={ROUTES.ASSISTANT_DASHBOARD}
                variant="darkGlass"
                size="lg"
              >
                <span>{t('runnerCta.exploreCta')}</span>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default RunnerCtaSection;
