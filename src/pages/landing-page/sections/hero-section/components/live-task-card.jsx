import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatusDot from '../../../../../components/ui/status-dot';
import { useReducedMotion } from '../../../../../hooks/use-reduced-motion';
import { HERO_PREVIEW_TASK } from '../../../data/landing-page-data';

const pad = (value) => String(value).padStart(2, '0');

export function LiveTaskCard() {
  const { t } = useTranslation('landing');
  const prefersReducedMotion = useReducedMotion();
  const [elapsedSeconds, setElapsedSeconds] = useState(
    HERO_PREVIEW_TASK.initialSeconds
  );

  // Decorative live timer preview (not a real booking timer)
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [prefersReducedMotion]);

  const hours = pad(Math.floor(elapsedSeconds / 3600));
  const minutes = pad(Math.floor((elapsedSeconds % 3600) / 60));
  const seconds = pad(elapsedSeconds % 60);

  return (
    <div className="meshwari-rise-in-delayed relative">
      {/* Ambient teal glow beneath card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 -end-4 start-8 top-10 -z-10 rounded-[36px] bg-[var(--color-primary)]/20 blur-3xl"
      />

      <div
        aria-label={t('hero.liveCard.ariaLabel')}
        className="meshwari-hero-card relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[var(--color-brand-surface-from)] via-[var(--color-brand-surface-via)] to-[var(--color-brand-surface-to)] p-6 sm:p-8 text-white shadow-[var(--shadow-lg)] ring-1 ring-white/12"
      >
        {/* Subtle radial highlight & concentric decorative ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full border border-white/10 shadow-[0_0_0_24px_rgba(255,255,255,0.02),0_0_0_48px_rgba(255,255,255,0.015)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute end-0 top-0 h-48 w-48 rounded-full bg-[#479692]/20 blur-3xl"
        />

        {/* Breathing orbit accent dots */}
        <span
          aria-hidden="true"
          className="meshwari-orbit-dot absolute end-14 top-28 h-1.5 w-1.5"
          style={{ animationDelay: '1.1s' }}
        />
        <span
          aria-hidden="true"
          className="meshwari-orbit-dot absolute bottom-12 end-6 h-1.5 w-1.5"
          style={{ animationDelay: '0.6s' }}
        />

        {/* Card top row */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/90">
            <Timer className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-primary)] shadow-sm ring-1 ring-white/10">
            <StatusDot size="sm" />
            <span>{t('hero.liveCard.statusLabel')}</span>
          </div>
        </div>

        {/* Live timer display */}
        <div className="relative z-10 mt-7">
          <div
            dir="ltr"
            aria-live="off"
            className="msw-ltr-isolate inline-block font-display text-4xl sm:text-[54px] font-bold leading-none tracking-[0.06em] tabular-nums"
          >
            <span className="text-white">{hours}</span>
            <span className="mx-1 text-[var(--color-accent)]">:</span>
            <span className="text-[var(--color-accent)]">{minutes}</span>
            <span className="mx-1 text-[var(--color-accent)]">:</span>
            <span className="text-white">{seconds}</span>
          </div>
          <p className="mt-2.5 text-xs sm:text-[13px] text-white/75">
            {t('hero.liveCard.caption')}
          </p>

          {/* Animated progress bar */}
          <div
            role="progressbar"
            aria-valuenow={HERO_PREVIEW_TASK.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('hero.liveCard.progressLabel')}
            className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/20"
          >
            <div
              className="meshwari-progress-fill h-full rounded-full bg-gradient-to-r rtl:bg-gradient-to-l from-[#149B92] via-[#479692] to-[var(--color-accent)]"
              style={{ width: `${HERO_PREVIEW_TASK.progressPercent}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-white/75">{t('hero.liveCard.progressLabel')}</span>
            <strong className="font-semibold text-[var(--color-accent)]">
              {t('hero.liveCard.progressCompleted', {
                percent: HERO_PREVIEW_TASK.progressPercent,
              })}
            </strong>
          </div>
        </div>

        {/* Active task & assistant footer */}
        <div className="relative z-10 mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-5">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65">
              {t('hero.liveCard.activeTaskLabel')}
            </span>
            <h3 className="mt-1 font-display text-base font-semibold tracking-[-0.01em] text-[var(--color-accent)]">
              {t('hero.liveCard.activeTaskTitle')}
            </h3>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)] font-display text-sm font-bold text-white ring-1 ring-white/15">
              {t('hero.liveCard.assistantInitials')}
            </div>
            <div className="leading-tight">
              <span className="block text-[11px] font-medium text-[var(--color-accent)]">
                {t('hero.liveCard.assistantRole')}
              </span>
              <strong className="block text-xs font-semibold text-white">
                {t('hero.liveCard.assistantName')}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LiveTaskCard;
