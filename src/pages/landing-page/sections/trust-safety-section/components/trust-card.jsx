import {
  Award,
  BadgeCheck,
  ClipboardCheck,
  Clock,
  Headphones,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatusDot from '../../../../../components/ui/status-dot';

const ICON_MAP = {
  clock: Clock,
  clipboardCheck: ClipboardCheck,
  award: Award,
  badgeCheck: BadgeCheck,
  headphones: Headphones,
};

export function TrustCard({ feature }) {
  const { t } = useTranslation('landing');
  const Icon = ICON_MAP[feature.iconName] || Clock;
  const title = t(`trustSafety.features.${feature.id}.title`);
  const description = t(`trustSafety.features.${feature.id}.description`);

  if (feature.dark) {
    return (
      <article className="meshwari-card-lift relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-br from-[var(--color-brand-surface-from)] via-[var(--color-brand-surface-via)] to-[var(--color-brand-surface-to)] p-7 sm:p-8 text-white shadow-[var(--shadow-lg)]">
        {/* Subtle decorative orbit rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-10 -top-12 h-40 w-40 rounded-full border border-white/10 shadow-[0_0_0_16px_rgba(255,255,255,0.025),0_0_0_32px_rgba(255,255,255,0.015)]"
        />

        <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/15">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="relative z-10 mt-8">
          <h3 className="msw-card-title text-xl font-bold leading-[var(--leading-card-title)] tracking-[var(--tracking-heading)] text-white">
            {title}
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-white/75">
            {description}
          </p>
        </div>

        <StatusDot size="md" className="absolute bottom-7 end-7" />
      </article>
    );
  }

  return (
    <article className="meshwari-card-lift flex h-full min-h-[200px] flex-col justify-between rounded-[24px] border border-[var(--color-divider)] bg-[var(--color-background)] p-7 sm:p-8 shadow-[0_6px_20px_rgba(0,60,57,0.025)] hover:bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/20">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="mt-8">
        <h3 className="msw-card-title text-xl font-bold leading-[var(--leading-card-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>
    </article>
  );
}

export default TrustCard;
