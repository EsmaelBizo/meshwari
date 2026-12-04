import { Link } from 'react-router-dom';
import { AlignLeft, ArrowRight, Clock, MapPin, Package, Timer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '../../../../../constants/route-name';
import StatusDot from '../../../../../components/ui/status-dot';

const ICON_MAP = {
  package: Package,
  timer: Timer,
  list: AlignLeft,
};

export function ServiceCard({ service }) {
  const { t } = useTranslation('landing');
  const Icon = ICON_MAP[service.iconName] || Package;
  const keyPrefix = `services.items.${service.id}`;

  const code = t(`${keyPrefix}.code`);
  const title = t(`${keyPrefix}.title`);
  const description = t(`${keyPrefix}.description`);
  const proofText = t(`${keyPrefix}.proofText`);
  const ctaLabel = t(`${keyPrefix}.ctaLabel`);

  if (service.featured) {
    return (
      <article className="meshwari-card-lift group relative overflow-hidden rounded-[24px] bg-gradient-to-r rtl:bg-gradient-to-l from-[var(--color-brand-surface-from)] via-[var(--color-brand-surface-via)] to-[var(--color-brand-surface-to)] p-7 sm:p-9 text-white shadow-[var(--shadow-lg)] md:col-span-2">
        {/* Decorative concentric rings & floating icons on the end edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -end-12 -top-20 h-80 w-80 rounded-full border border-white/10 shadow-[0_0_0_28px_rgba(255,255,255,0.025)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:flex items-center gap-16 absolute bottom-8 start-1/2 -translate-x-1/2 rtl:translate-x-1/2"
        >
          <span className="h-2.5 w-2.5 rounded-full border-2 border-white/75" />
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-primary-text)] shadow-sm">
            <MapPin className="h-3.5 w-3.5" />
          </span>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:flex items-center justify-center absolute bottom-9 end-44 h-9 w-9 rounded-full border border-white/25 bg-white/10 text-white/80"
        >
          <Clock className="h-4 w-4" />
        </div>
        <span
          aria-hidden="true"
          className="meshwari-orbit-dot hidden md:block absolute bottom-20 end-40 h-2 w-2"
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-xs font-medium tracking-[0.12em] text-white/60">
            {code}
          </span>
        </div>

        <h3 className="relative z-10 mt-6 msw-section-title text-2xl sm:text-[28px] font-bold leading-[var(--leading-section-title)] tracking-[var(--tracking-display)] text-white">
          {title}
        </h3>
        <p className="relative z-10 mt-2.5 max-w-md text-sm leading-relaxed text-white/75">
          {description}
        </p>

        <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-primary)]">
            <StatusDot size="sm" delay={service.dotDelay} />
            <span>{proofText}</span>
          </span>

          <Link
            to={ROUTES.FIND_ASSISTANTS}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent-text)] transition-all duration-200 hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-brand-surface)] rounded"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="meshwari-card-lift group relative overflow-hidden rounded-[24px] border border-[var(--color-divider)] bg-[var(--color-surface)] p-7 sm:p-8 shadow-[var(--shadow-md)] hover:border-[var(--color-primary-border)]/25">
      {/* Subtle lime corner bloom on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -end-16 h-40 w-40 rounded-full bg-[var(--color-accent)]/20 blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="text-xs font-medium tracking-[0.12em] text-[var(--color-text-subtle)]">
          {code}
        </span>
      </div>

      <h3 className="relative z-10 mt-6 msw-section-title text-2xl font-bold leading-[var(--leading-section-title)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)]">
        {title}
      </h3>
      <p className="relative z-10 mt-2.5 min-h-[44px] max-w-md text-sm leading-relaxed text-[var(--color-text-muted)]">
        {description}
      </p>

      <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-primary)]">
          <StatusDot size="sm" delay={service.dotDelay} />
          <span>{proofText}</span>
        </span>

        <Link
          to={ROUTES.FIND_ASSISTANTS}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary-text)] transition-all duration-200 hover:gap-3 hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 rounded"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default ServiceCard;
