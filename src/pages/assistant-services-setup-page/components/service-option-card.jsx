import { useTranslation } from 'react-i18next';
import { Check, Package, ShoppingBag } from 'lucide-react';

const ICON_MAP = {
  'shopping-bag': ShoppingBag,
  package: Package,
};

export function ServiceOptionCard({
  service,
  isSelected,
  onToggle,
  className = '',
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const IconComponent = ICON_MAP[service.iconKey] || ShoppingBag;
  const isMintCard = service.cardTint === 'mint';

  const surfaceClasses = isSelected
    ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] ring-1 ring-[var(--color-primary-border)]/20 shadow-[0_10px_28px_rgba(0,109,103,0.10)]'
    : isMintCard
      ? 'border-[var(--color-success-border)]/80 bg-[var(--color-primary-soft)]/70 shadow-[var(--shadow-sm)] hover:border-[var(--color-primary-border)]/60'
      : 'border-[var(--color-border)]/90 bg-[var(--color-surface)] shadow-[var(--shadow-sm)] hover:border-[var(--color-primary-border)]/50';

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isSelected}
      onClick={() => onToggle(service.id)}
      className={[
        'meshwari-card-lift group relative flex min-h-[142px] w-full flex-col justify-between rounded-2xl border p-5 sm:p-6 text-start cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2',
        surfaceClasses,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex w-full items-start justify-between gap-4">
        <span
          aria-hidden="true"
          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-200 ${
            isSelected
              ? 'text-[var(--color-primary-text)]'
              : 'text-[var(--color-text-primary)]'
          }`}
        >
          <IconComponent className="h-[22px] w-[22px]" strokeWidth={1.65} />
        </span>

        <span
          aria-hidden="true"
          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-all duration-200 ${
            isSelected
              ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)] text-white shadow-[0_2px_8px_rgba(0,109,103,0.28)]'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] group-hover:border-[var(--color-primary-border)]/60'
          }`}
        >
          {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
        </span>
      </div>

      <div className="mt-6">
        <h3 className="font-display text-[16px] sm:text-[17px] font-bold leading-snug text-[var(--color-text-primary)]">
          {t(`servicesSetup.services.items.${service.id}.title`)}
        </h3>
        <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[var(--color-text-muted)]">
          {t(`servicesSetup.services.items.${service.id}.description`)}
        </p>
      </div>
    </button>
  );
}

export default ServiceOptionCard;
