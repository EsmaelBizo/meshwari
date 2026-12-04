import { Check, ChevronRight, Package } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SERVICE_ICON_MAP } from '../data/service-selection-data';

/**
 * Selectable service option card rendered inside ServiceSelectionModal.
 * Supports both 'confirm' (radio selection + Continue CTA) and 'instant'
 * (immediate single-click selection) interaction modes.
 */
export function ServiceOptionCard({
  service,
  isSelected = false,
  selectionMode = 'confirm',
  disabled = false,
  onSelect,
  onKeyDown,
  buttonRef,
}) {
  const { t } = useTranslation(['services', 'common']);
  const IconComponent =
    service.icon || SERVICE_ICON_MAP[service.iconKey] || Package;
  const isConfirmMode = selectionMode === 'confirm';

  const displayTitle = t(
    `serviceSelectionModal.defaultServices.${service.id}.title`,
    { defaultValue: service.title }
  );
  const displayDescription = service.description
    ? t(`serviceSelectionModal.defaultServices.${service.id}.description`, {
        defaultValue: service.description,
      })
    : '';

  return (
    <button
      ref={buttonRef}
      type="button"
      role={isConfirmMode ? 'radio' : undefined}
      aria-checked={isConfirmMode ? isSelected : undefined}
      disabled={disabled}
      onClick={() => onSelect?.(service)}
      onKeyDown={onKeyDown}
      className={[
        'group relative flex w-full items-center gap-3.5 sm:gap-4 rounded-[18px] border p-3.5 sm:p-4 text-start transition-all duration-200 cursor-pointer select-none',
        'min-h-[76px] sm:min-h-[81px]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        isSelected
          ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/70 shadow-[0_8px_22px_rgba(0,109,103,0.10)] ring-1 ring-[var(--color-focus-ring)]/20'
          : 'border-[var(--color-border)]/90 bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-background)] hover:shadow-[0_8px_22px_rgba(0,60,57,0.06)] active:scale-[0.995]',
      ].join(' ')}
    >
      {/* Service icon tile */}
      <span
        aria-hidden="true"
        className={[
          'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200',
          isSelected
            ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)] text-white shadow-[var(--shadow-brand)]'
            : 'border-[var(--color-border)] bg-[var(--color-primary-soft)]/85 text-[var(--color-primary-text)] group-hover:border-[var(--color-primary-border)]/30 group-hover:bg-[var(--color-primary-soft-hover)]',
        ].join(' ')}
      >
        <IconComponent className="h-5 w-5" strokeWidth={1.8} />
      </span>

      {/* Title & description */}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[15px] sm:text-base font-bold leading-snug text-[var(--color-text-primary)] break-words">
          {displayTitle}
        </span>
        {displayDescription ? (
          <span className="mt-0.5 block text-[13px] sm:text-sm leading-relaxed text-[var(--color-text-muted)] break-words">
            {displayDescription}
          </span>
        ) : null}
      </span>

      {/* Trailing interaction affordance */}
      <span aria-hidden="true" className="shrink-0 ps-1">
        {isConfirmMode ? (
          <span
            className={[
              'flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-200',
              isSelected
                ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] group-hover:border-[var(--color-primary-border)]/60',
            ].join(' ')}
          >
            {isSelected ? <Check className="h-3.5 w-3.5" strokeWidth={2.6} /> : null}
          </span>
        ) : (
          <ChevronRight
            className="msw-rtl-flip h-5 w-5 text-[var(--color-text-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-[var(--color-primary-text)]"
            strokeWidth={2}
          />
        )}
      </span>
    </button>
  );
}

export default ServiceOptionCard;
