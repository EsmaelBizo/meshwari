import { Check, Clock, Image, Lock, Pencil, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function StepVisual({ stepId, stepBadge }) {
  const { t } = useTranslation('landing');

  return (
    <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[var(--color-primary-soft-hover)]/75 px-5 pt-4 pb-8">
      {/* Subtle concentric background circle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-44 w-44 rounded-full border border-[var(--color-primary-border)]/10 shadow-[0_0_0_18px_rgba(255,255,255,0.22)]"
      />

      {/* Step-specific mini-UI illustration */}
      <div className="relative z-10 w-full max-w-[210px] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
        {stepId === 'step-01' && (
          <div className="relative rounded-2xl bg-[var(--color-surface)] p-3.5 shadow-[var(--shadow-md)]">
            <span
              aria-hidden="true"
              className="absolute -end-2.5 -top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-text-primary)] shadow-md ring-1 ring-[var(--color-border)]"
            >
              <Pencil className="h-3.5 w-3.5" />
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="h-2 w-12 rounded-full bg-[var(--color-primary-soft-hover)]" />
              <span className="rounded-md bg-[var(--color-background-secondary)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                {t('howItWorks.visuals.step01Time')}
              </span>
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 w-4/5 rounded-full bg-[var(--color-surface-muted)]" />
              <div className="h-1.5 w-3/5 rounded-full bg-[var(--color-primary-soft-hover)]" />
            </div>
            <div className="mt-3.5 flex items-center justify-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-[11px] font-semibold text-white">
              <Clock className="h-3 w-3 text-[var(--color-accent-text)]" aria-hidden="true" />
              <span>{t('howItWorks.visuals.step01Slot')}</span>
            </div>
          </div>
        )}

        {stepId === 'step-02' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-primary-border)]/40 bg-[var(--color-surface)] p-2.5 shadow-[var(--shadow-md)]">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-primary)] font-display text-[10px] font-bold text-white">
                  {t('howItWorks.visuals.step02Initials')}
                </span>
                <div className="leading-tight">
                  <span className="block text-[11px] font-bold text-[var(--color-text-primary)]">
                    {t('howItWorks.visuals.step02Name')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] text-[var(--color-text-secondary)]">
                    <span>{t('howItWorks.visuals.step02Verified')}</span>
                    <span aria-hidden="true">•</span>
                    <Star className="h-2.5 w-2.5 fill-[var(--color-primary-text)] text-[var(--color-primary-text)]" aria-hidden="true" />
                    <span dir="ltr" className="msw-ltr-isolate">4.9</span>
                  </span>
                </div>
              </div>
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-accent)] text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-[var(--color-surface-glass)] px-2.5 py-2">
              <span className="h-5 w-5 rounded-md bg-[var(--color-surface-muted)]" />
              <div className="flex-1 space-y-1">
                <div className="h-1.5 w-3/4 rounded-full bg-[var(--color-surface-muted)]" />
                <div className="h-1.5 w-1/2 rounded-full bg-[var(--color-primary-soft-hover)]" />
              </div>
            </div>
          </div>
        )}

        {stepId === 'step-03' && (
          <div className="relative rounded-2xl bg-[var(--color-brand-surface)] p-3.5 text-white shadow-[var(--shadow-md)]">
            <span
              aria-hidden="true"
              className="absolute -end-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-accent)] text-white shadow-sm"
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </span>
            <div className="flex items-center justify-between">
              <span className="h-3 w-8 rounded-full bg-[var(--color-accent)]" />
              <Lock className="h-3.5 w-3.5 text-white/60" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px]">
              <span className="inline-flex items-center gap-1 text-white/80">
                <span>{t('howItWorks.visuals.step03BookingLabel')}</span>
                <span dir="ltr" className="msw-ltr-isolate">
                  {t('howItWorks.visuals.step03BookingCode')}
                </span>
              </span>
              <span className="font-semibold text-[var(--color-accent-text)]">
                {t('howItWorks.visuals.step03Locked')}
              </span>
            </div>
            <div className="mt-2.5 rounded-full bg-[var(--color-surface)] px-3 py-1.5 text-center text-[10px] font-semibold text-[var(--color-text-primary)]">
              {t('howItWorks.visuals.step03Confirmed')}
            </div>
          </div>
        )}

        {stepId === 'step-04' && (
          <div className="rounded-2xl bg-[var(--color-surface)] p-3 shadow-[var(--shadow-md)] space-y-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-primary)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
                {t('howItWorks.visuals.step04Purchased')}
              </span>
              <span className="font-semibold text-[var(--color-primary-text)]">
                {t('howItWorks.visuals.step04Done')}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-primary)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
                {t('howItWorks.visuals.step04Receipt')}
              </span>
              <span className="font-semibold text-[var(--color-primary-text)]">
                {t('howItWorks.visuals.step04Done')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-2 py-1.5 text-[10px]">
              <span className="inline-flex items-center gap-1 font-medium text-[var(--color-text-primary)]">
                <Image className="h-3 w-3 text-[var(--color-primary-text)]" aria-hidden="true" />
                {t('howItWorks.visuals.step04PhotoProof')}
              </span>
              <span className="rounded bg-[var(--color-primary)] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                {t('howItWorks.visuals.step04Verified')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom-start STEP 0X badge */}
      <span className="absolute bottom-3 start-4 z-10 rounded-full bg-[var(--color-primary)] px-3 py-1 text-[10px] font-bold tracking-[0.08em] text-white">
        {stepBadge}
      </span>
    </div>
  );
}

export default StepVisual;
