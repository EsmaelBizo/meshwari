import { useEffect } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Info,
  Loader2,
  MapPin,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import { formatCurrency } from '../../../../../i18n/formatters';
import { formatDisplayDate } from '../../../data/create-request-data';

export function RequestReviewModal({
  isOpen,
  assistant,
  selectedCategory,
  estimatedServiceFee = null,
  isShoppingCategory = false,
  submitError = '',
  values,
  isSubmitting,
  onConfirm,
  onClose,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen || !assistant) return null;

  const serviceName =
    selectedCategory?.name ||
    assistant.specialty ||
    t('createRequest.sidebar.notSelected');
  const startTimeLabel = t(
    `createRequest.schedule.timeSlots.${values.preferredStartTime}`,
    { defaultValue: values.preferredStartTime }
  );
  const durationLabel = t(
    `createRequest.schedule.durations.${values.estimatedDuration}`,
    { defaultValue: values.estimatedDuration }
  );
  const formattedBudget = formatCurrency(values.estimatedBudget, {
    language: i18n.language,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const formattedServiceFee =
    estimatedServiceFee != null && Number.isFinite(Number(estimatedServiceFee))
      ? formatCurrency(estimatedServiceFee, {
          language: i18n.language,
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })
      : null;

  const DetailsIcon = isShoppingCategory ? ShoppingBag : ClipboardList;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-request-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-divider)] p-5 sm:px-6">
          <div>
            <h2
              id="review-request-title"
              className="font-display text-lg font-bold text-[var(--color-text-primary)]"
            >
              {t('createRequest.reviewModal.title')}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {t('createRequest.reviewModal.subtitle', {
                name: assistant.fullName || assistant.name,
              })}
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label={t('createRequest.reviewModal.closeAria')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 overflow-y-auto p-5 sm:px-6">
          {/* Assistant strip */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-divider)] bg-[var(--meshwari-surface-subtle)] px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] font-display text-xs font-bold text-[var(--color-primary-text)]">
                {assistant.initials}
              </span>
              <div>
                <p className="text-sm font-bold text-[var(--color-text-primary)]">
                  {assistant.fullName || assistant.name}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">{serviceName}</p>
              </div>
            </div>
            <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary-text)]">
              {t('createRequest.reviewModal.requestOnly')}
            </span>
          </div>

          {/* Task description / shopping list */}
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              <DetailsIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {isShoppingCategory
                ? t('createRequest.reviewModal.shoppingList')
                : t('createRequest.reviewModal.taskDetails', {
                    defaultValue: 'Task details',
                  })}
            </h3>
            <pre className="mt-1.5 whitespace-pre-wrap rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-3.5 font-sans text-sm leading-relaxed text-[var(--color-text-primary)]">
              {values.itemsList}
            </pre>
          </div>

          {/* Key metadata grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--color-divider)] p-3">
              <span className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
                {t('createRequest.reviewModal.deliveryAddress')}
              </span>
              <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                {values.deliveryAddress}
              </p>
              {values.pickupAddress?.trim() && (
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  {t('createRequest.reviewModal.pickupPrefix', {
                    address: values.pickupAddress.trim(),
                    defaultValue: `Pickup: ${values.pickupAddress.trim()}`,
                  })}
                </p>
              )}
              {values.preferredStore?.trim() && (
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  {t('createRequest.reviewModal.storePrefix', {
                    store: values.preferredStore.trim(),
                  })}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--color-divider)] p-3">
              <span className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                <Calendar className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
                {t('createRequest.reviewModal.preferredTiming')}
              </span>
              <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                {formatDisplayDate(
                  values.preferredDate,
                  i18n.language,
                  t('createRequest.sidebar.notSelected')
                )}{' '}
                · {startTimeLabel}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {durationLabel}
              </p>
            </div>
          </div>

          {/* Budget & Preferences */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-divider)] px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />
                <span className="text-sm text-[var(--color-text-muted)]">
                  {t('createRequest.reviewModal.estimatedBudget')}
                </span>
                <span className="font-display text-base font-bold text-[var(--color-primary-text)]">
                  {formattedBudget}
                </span>
              </div>
              {formattedServiceFee && (
                <span className="text-xs text-[var(--color-text-muted)]">
                  ({t('createRequest.sidebar.estimatedServiceFee', {
                    defaultValue: 'Estimated service fee',
                  })}:{' '}
                  <strong className="text-[var(--color-text-primary)]">
                    {formattedServiceFee}
                  </strong>
                  )
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${
                  values.sendProgressUpdates ? 'text-[var(--color-primary-text)]' : 'text-[var(--color-border)]'
                }`}
                aria-hidden="true"
              />
              {values.sendProgressUpdates
                ? t('createRequest.reviewModal.progressUpdatesOn')
                : t('createRequest.reviewModal.progressUpdatesOff')}
            </span>
          </div>

          {values.additionalInstructions.trim() && (
            <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-3.5">
              <span className="block text-xs font-semibold text-[var(--color-text-muted)]">
                {t('createRequest.reviewModal.additionalInstructions')}
              </span>
              <p className="mt-1 text-sm text-[var(--color-text-primary)]">
                {values.additionalInstructions}
              </p>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-error)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Live confirmation notice */}
          <div className="flex items-start gap-2 rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-3.5 py-2.5 text-xs text-[var(--color-info)]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-info)]" aria-hidden="true" />
            <p>
              <strong>
                {t('createRequest.reviewModal.liveNoticeStrong', {
                  defaultValue: 'No upfront charge:',
                })}
              </strong>{' '}
              {t('createRequest.reviewModal.liveNoticeText', {
                defaultValue:
                  'Your request is sent directly to the assistant for review. Payment is only uploaded after the task is completed.',
              })}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--color-divider)] p-5 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={onClose}
            className="w-full sm:w-auto text-[var(--color-text-primary)]"
          >
            {t('createRequest.reviewModal.editDetails')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {t('createRequest.reviewModal.sendingRequest', {
                  defaultValue: 'Sending request...',
                })}
              </>
            ) : (
              <>
                {t('createRequest.reviewModal.confirmSend')}
                <ArrowRight className="msw-rtl-flip h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default RequestReviewModal;
