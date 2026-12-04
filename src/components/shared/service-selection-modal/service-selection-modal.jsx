import { useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Package, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../ui/button';
import StatusDot from '../../ui/status-dot';
import { useReducedMotion } from '../../../hooks/use-reduced-motion';
import ServiceOptionCard from './components/service-option-card';
import {
  ServiceSelectionEmpty,
  ServiceSelectionError,
  ServiceSelectionLoading,
} from './components/service-selection-states';
import {
  DEFAULT_ASSISTANT,
  DEFAULT_ASSISTANT_SERVICES,
  SERVICE_ICON_MAP,
} from './data/service-selection-data';
import { useModalAccessibility } from './hooks/use-modal-accessibility';

/**
 * ServiceSelectionModal
 *
 * Pre-request modal dialog where a customer chooses which service an assistant
 * offers (e.g. Shopping Assistance or Pickup & Drop-off) before proceeding to
 * enter task details.
 *
 * Integration modes:
 * - Controlled: pass `isOpen`, `onClose`, `onSelectService`, `assistant`, and `services`.
 * - Standalone preview: render without props to explore local mock data and interactions.
 */
export function ServiceSelectionModal({
  isOpen: controlledIsOpen,
  onClose,
  onSelectService,
  assistant = DEFAULT_ASSISTANT,
  services = DEFAULT_ASSISTANT_SERVICES,
  initialSelectedId = null,
  selectionMode = 'confirm',
  isLoading = false,
  error = null,
  onRetry,
  title,
  subtitle,
  eyebrow,
  className = '',
}) {
  const { t } = useTranslation(['services', 'common']);
  const isControlled = typeof controlledIsOpen === 'boolean';
  const [internalIsOpen, setInternalIsOpen] = useState(true);
  const [selectedServiceId, setSelectedServiceId] = useState(initialSelectedId);
  const [standaloneConfirmedService, setStandaloneConfirmedService] = useState(null);

  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;
  const prefersReducedMotion = useReducedMotion();

  const dialogRef = useRef(null);
  const firstOptionRef = useRef(null);
  const optionRefs = useRef([]);

  const titleId = useId();
  const descriptionId = useId();

  const resolvedTitle = title ?? t('serviceSelectionModal.title');
  const resolvedSubtitle = subtitle ?? t('serviceSelectionModal.subtitle');
  const resolvedEyebrow = eyebrow ?? t('serviceSelectionModal.eyebrow');

  const activeServices = Array.isArray(services) ? services : [];
  const selectedService =
    activeServices.find((item) => item.id === selectedServiceId) || null;

  const handleClose = () => {
    setStandaloneConfirmedService(null);
    if (onClose) {
      onClose();
      return;
    }
    if (!isControlled) {
      setInternalIsOpen(false);
    }
  };

  const handleReopenStandalone = () => {
    setStandaloneConfirmedService(null);
    setInternalIsOpen(true);
  };

  const handleConfirmSelection = (service) => {
    if (!service) return;
    if (onSelectService) {
      onSelectService(service);
      return;
    }
    setStandaloneConfirmedService(service);
  };

  const handleOptionSelect = (service) => {
    setSelectedServiceId(service.id);
    if (selectionMode === 'instant') {
      handleConfirmSelection(service);
    }
  };

  const handleOptionKeyDown = (event, index) => {
    if (activeServices.length <= 1) return;

    let nextIndex = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % activeServices.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + activeServices.length) % activeServices.length;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextService = activeServices[nextIndex];
      setSelectedServiceId(nextService.id);
      optionRefs.current[nextIndex]?.focus();
    }
  };

  useModalAccessibility({
    isOpen,
    onClose: handleClose,
    dialogRef,
    initialFocusRef: firstOptionRef,
  });

  if (!isOpen) {
    if (isControlled) {
      return null;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4 py-12">
        <div className="w-full max-w-md rounded-[24px] border border-[var(--color-divider)] bg-[var(--color-surface)] p-6 sm:p-8 text-center shadow-[0_18px_40px_rgba(0,60,57,0.08)]">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-primary-text)]">
            <StatusDot size="md" />
            <span>{t('serviceSelectionModal.standalone.badge')}</span>
          </div>
          <h1 className="mt-3 msw-modal-title text-xl sm:text-2xl font-bold leading-[var(--leading-card-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
            {t('serviceSelectionModal.standalone.closedTitle')}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
            {t('serviceSelectionModal.standalone.closedDescription', {
              assistantName:
                assistant?.name || t('serviceSelectionModal.standalone.thisAssistant'),
            })}
          </p>
          <div className="mt-6">
            <Button variant="primary" size="md" onClick={handleReopenStandalone}>
              {t('serviceSelectionModal.standalone.reopenCta')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  };

  const hasServices = !isLoading && !error && activeServices.length > 0;
  const ConfirmedIcon = standaloneConfirmedService
    ? standaloneConfirmedService.icon ||
      SERVICE_ICON_MAP[standaloneConfirmedService.iconKey] ||
      Package
    : null;

  const confirmedServiceTitle = standaloneConfirmedService
    ? t(
        `serviceSelectionModal.defaultServices.${standaloneConfirmedService.id}.title`,
        { defaultValue: standaloneConfirmedService.title }
      )
    : '';
  const confirmedServiceDescription = standaloneConfirmedService
    ? t(
        `serviceSelectionModal.defaultServices.${standaloneConfirmedService.id}.description`,
        { defaultValue: standaloneConfirmedService.description }
      )
    : '';

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--color-modal-backdrop)] p-0 sm:p-6 backdrop-blur-[2px]"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className={[
          'relative flex w-full max-w-[500px] max-h-[92dvh] sm:max-h-[88vh] flex-col overflow-hidden bg-[var(--color-surface)]',
          'rounded-t-[24px] sm:rounded-[24px] border border-[var(--color-divider)]/90',
          'shadow-[0_20px_45px_-10px_rgba(0,48,45,0.18),0_10px_20px_-8px_rgba(0,0,0,0.06)]',
          'focus:outline-none',
          !prefersReducedMotion ? 'meshwari-rise-in' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {/* Subtle mobile bottom-sheet handle */}
        <div
          aria-hidden="true"
          className="flex justify-center pt-3 pb-1 sm:hidden shrink-0"
        >
          <span className="h-1 w-10 rounded-full bg-[var(--color-surface-muted)]" />
        </div>

        {standaloneConfirmedService ? (
          /* Standalone frontend-only next-step preview (only when no external onSelectService is provided) */
          <div className="flex flex-col px-5 pt-4 pb-6 sm:px-9 sm:py-9 overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-primary-text)]">
                <StatusDot size="md" />
                <span>{t('serviceSelectionModal.standalone.nextStepBadge')}</span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label={t('serviceSelectionModal.closeAria')}
                className="flex h-10 w-10 -me-2 -mt-2 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-3.5 rounded-[18px] border border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)]/70 p-4">
              {ConfirmedIcon ? (
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white"
                >
                  <ConfirmedIcon className="h-5 w-5" strokeWidth={1.8} />
                </span>
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-bold text-[var(--color-text-primary)]">
                  {confirmedServiceTitle}
                </p>
                <p className="text-sm text-[var(--color-text-muted)]">
                  {confirmedServiceDescription}
                </p>
              </div>
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
            </div>

            <h2
              id={titleId}
              className="mt-5 msw-modal-title text-xl sm:text-2xl font-bold leading-[var(--leading-card-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]"
            >
              {t('serviceSelectionModal.standalone.readyTitle')}
            </h2>
            <p
              id={descriptionId}
              className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]"
            >
              {assistant?.name
                ? t('serviceSelectionModal.standalone.readyDescriptionWithAssistant', {
                    serviceTitle: confirmedServiceTitle,
                    assistantName: assistant.name,
                  })
                : t('serviceSelectionModal.standalone.readyDescription', {
                    serviceTitle: confirmedServiceTitle,
                  })}
            </p>

            <div className="mt-7 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                {t('serviceSelectionModal.close')}
              </button>
              <Button
                variant="outline"
                size="md"
                onClick={() => setStandaloneConfirmedService(null)}
              >
                <ArrowLeft className="msw-rtl-flip h-4 w-4" aria-hidden="true" />
                {t('serviceSelectionModal.changeService')}
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <header className="shrink-0 px-5 pt-3 pb-4 sm:px-9 sm:pt-9 sm:pb-5">
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex items-center gap-2 pt-1 text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-primary-text)]">
                  <StatusDot size="md" />
                  <span>{resolvedEyebrow}</span>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label={t('serviceSelectionModal.closeAria')}
                  className="flex h-10 w-10 -me-2 -mt-1.5 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <h2
                id={titleId}
                className="mt-3 msw-section-title text-[22px] sm:text-[26px] font-bold leading-[var(--leading-section-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]"
              >
                {resolvedTitle}
              </h2>

              <p
                id={descriptionId}
                className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--color-text-muted)]"
              >
                {resolvedSubtitle}
              </p>

              {/* Optional assistant context pill */}
              {assistant?.name ? (
                <div className="mt-4 inline-flex max-w-full items-center gap-2.5 rounded-full border border-[var(--color-divider)] bg-[var(--color-background)] py-1.5 ps-1.5 pe-3.5">
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] font-display text-[11px] font-bold text-white"
                  >
                    {assistant.initials ||
                      assistant.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                  </span>
                  <span className="truncate text-xs font-medium text-[var(--color-text-primary)]">
                    {assistant.name}
                  </span>
                  {assistant.isAvailable ? (
                    <span className="shrink-0 rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
                      {t('serviceSelectionModal.available')}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </header>

            {/* Scrollable Service Options */}
            <div className="flex-1 overflow-y-auto px-5 py-1 sm:px-9">
              {isLoading ? (
                <ServiceSelectionLoading />
              ) : error ? (
                <ServiceSelectionError error={error} onRetry={onRetry} />
              ) : !hasServices ? (
                <ServiceSelectionEmpty assistantName={assistant?.name} />
              ) : (
                <div
                  role={selectionMode === 'confirm' ? 'radiogroup' : 'group'}
                  aria-labelledby={titleId}
                  className="space-y-3 sm:space-y-3.5"
                >
                  {activeServices.map((service, index) => (
                    <ServiceOptionCard
                      key={service.id}
                      service={service}
                      isSelected={selectedServiceId === service.id}
                      selectionMode={selectionMode}
                      onSelect={handleOptionSelect}
                      onKeyDown={(event) => handleOptionKeyDown(event, index)}
                      buttonRef={(el) => {
                        optionRefs.current[index] = el;
                        if (index === 0) {
                          firstOptionRef.current = el;
                        }
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <footer className="shrink-0 px-5 pt-5 pb-6 sm:px-9 sm:pt-6 sm:pb-8">
              {selectionMode === 'confirm' && hasServices ? (
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex min-h-[46px] sm:min-h-[48px] w-full sm:w-auto items-center justify-center rounded-xl px-5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
                  >
                    {t('serviceSelectionModal.cancel')}
                  </button>
                  <Button
                    variant="primary"
                    size="md"
                    disabled={!selectedService}
                    onClick={() => handleConfirmSelection(selectedService)}
                    className="w-full sm:w-auto disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none"
                  >
                    <span>{t('serviceSelectionModal.continue')}</span>
                    <ArrowRight
                      className="msw-rtl-flip h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-xl px-5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
                  >
                    {t('serviceSelectionModal.cancel')}
                  </button>
                </div>
              )}
            </footer>
          </>
        )}
      </div>
    </div>
  );
}

export default ServiceSelectionModal;
