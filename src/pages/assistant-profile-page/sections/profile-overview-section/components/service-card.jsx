import { Check, Package, ShoppingCart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const SERVICE_ICONS = {
  'shopping-cart': ShoppingCart,
  package: Package,
};

const ICON_ACCENT_STYLES = {
  teal: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
  lime: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]',
};

/**
 * Interactive service card inside the assistant's "Services & skills" section.
 */
export function ServiceCard({ service, isSelected = false, onSelect }) {
  const { t } = useTranslation(['services', 'common']);
  const Icon = SERVICE_ICONS[service.icon] || ShoppingCart;
  const iconTone = ICON_ACCENT_STYLES[service.accent] || ICON_ACCENT_STYLES.teal;

  const title = t(`assistantProfile.mockData.services.${service.id}.title`, {
    defaultValue: service.title,
  });
  const description = t(
    `assistantProfile.mockData.services.${service.id}.description`,
    { defaultValue: service.description }
  );

  return (
    <button
      type="button"
      onClick={() => onSelect?.(service.id)}
      aria-pressed={isSelected}
      className={`meshwari-card-lift group relative flex w-full items-start gap-3.5 rounded-2xl border p-4 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer ${
        isSelected
          ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/60 shadow-[0_8px_24px_rgba(0,109,103,0.08)]'
          : 'border-[var(--color-divider)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/40'
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>

      <div className="min-w-0 flex-1 pe-5">
        <h3 className="font-display text-sm font-semibold text-[var(--color-text-primary)] sm:text-[15px]">
          {title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-[13px]">
          {description}
        </p>
      </div>

      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute end-3.5 top-3.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-white"
        >
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

export default ServiceCard;
