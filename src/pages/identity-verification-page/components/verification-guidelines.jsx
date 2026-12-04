import { useTranslation } from 'react-i18next';
import { Lock, ShieldCheck } from 'lucide-react';
import Reveal from '../../../components/shared/reveal';

const ICON_MAP = {
  'shield-check': ShieldCheck,
  lock: Lock,
};

/**
 * Trust and quality-check callout cards displayed in the left column on desktop
 * and below the upload card on mobile/tablet so the primary form stays immediately reachable.
 */
export function VerificationGuidelines({ items = [], className = '' }) {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <div
      className={`grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-1 lg:gap-4 ${className}`}
    >
      {items.map((item, index) => {
        const Icon = ICON_MAP[item.icon] || ShieldCheck;

        return (
          <Reveal key={item.id} delay={index + 1}>
            <div className="meshwari-card-lift flex h-full items-start gap-3.5 rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-primary-soft)] p-4 sm:rounded-3xl sm:p-5">
              <div
                aria-hidden="true"
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-primary-text)] shadow-[var(--shadow-sm)]"
              >
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                <strong className="font-semibold text-[var(--color-primary-text)]">
                  {t(`identityVerification.guidelines.${item.id}.title`)}
                </strong>{' '}
                {t(`identityVerification.guidelines.${item.id}.description`)}
              </p>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

export default VerificationGuidelines;
