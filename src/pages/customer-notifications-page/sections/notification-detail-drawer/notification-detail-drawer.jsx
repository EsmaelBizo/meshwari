import { useEffect } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Info,
  User,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import StatusDot from '../../../../components/ui/status-dot';
import { NOTIFICATION_TONES } from '../../data/notifications-data';

/**
 * Responsive detail drawer (slide-over on tablet/desktop, bottom sheet on mobile)
 * displaying contextual booking, payment, or support details for a selected notification.
 */
export function NotificationDetailDrawer({
  notification,
  isOfferConfirmed = false,
  onClose,
  onConfirmDemoAction,
  onNavigateToRoute,
}) {
  const { t } = useTranslation('dashboard');

  useEffect(() => {
    if (!notification) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notification, onClose]);

  if (!notification) {
    return null;
  }

  const tone = NOTIFICATION_TONES[notification.tone] || NOTIFICATION_TONES.teal;
  const { detail } = notification;
  const prefix = `customerNotifications.items.${notification.i18nKey}`;
  const detailPrefix = `${prefix}.detail`;

  const title = t(`${prefix}.title`);
  const badgeLabel = t(`${prefix}.badgeLabel`);
  const timestamp = t(`${prefix}.timestamp`);
  const primaryCtaLabel = t(`${detailPrefix}.primaryCtaLabel`);

  const handlePrimaryAction = () => {
    if (notification.targetRoute && typeof onNavigateToRoute === 'function') {
      onClose();
      onNavigateToRoute(notification.targetRoute);
      return;
    }

    onConfirmDemoAction(
      notification.id,
      isOfferConfirmed
        ? t('customerNotifications.drawer.alreadyConfirmed')
        : primaryCtaLabel.replace(/\s*\((Demo|تجريبي)\)$/i, '')
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-detail-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label={t('customerNotifications.drawer.closeAria')}
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-modal-backdrop)] backdrop-blur-[2px] transition-opacity cursor-pointer"
      />

      {/* Panel */}
      <div className="relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-lg)] sm:h-full sm:max-h-none sm:max-w-[460px] sm:rounded-none sm:border-t-0 sm:border-s">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-divider)] px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge intent={tone.badgeIntent} size="sm">
                {notification.isLive && <StatusDot size="sm" />}
                <span>{badgeLabel}</span>
              </Badge>
              {notification.referenceId && (
                <span
                  dir="ltr"
                  className="msw-ltr-isolate text-xs font-semibold text-[var(--color-text-muted)]"
                >
                  {notification.referenceId}
                </span>
              )}
            </div>
            <h2
              id="notification-detail-title"
              className="msw-card-title text-lg"
            >
              {title}
            </h2>
            <p className="text-xs font-medium text-[var(--color-text-subtle)]">
              {timestamp}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('customerNotifications.drawer.closeAria')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <p className="msw-eyebrow text-[11px] font-bold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--color-primary-text)]">
            {t(`${detailPrefix}.eyebrow`)}
          </p>

          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {t(`${detailPrefix}.summary`)}
          </p>

          {/* Metadata Card */}
          <div className="space-y-2.5 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] p-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-[var(--color-text-muted)]">
                {t('customerNotifications.drawer.serviceLabel')}
              </span>
              <span className="text-end font-semibold text-[var(--color-text-primary)]">
                {t(`${detailPrefix}.serviceType`)}
              </span>
            </div>

            {detail?.assistantName && (
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="inline-flex items-center gap-1.5 text-[var(--color-text-muted)]">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('customerNotifications.drawer.assistantLabel')}</span>
                </span>
                <span className="font-semibold text-[var(--color-text-primary)]">
                  {detail.assistantName}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 text-[var(--color-text-muted)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('customerNotifications.drawer.scheduleLabel')}</span>
              </span>
              <span className="text-end font-medium text-[var(--color-text-primary)]">
                {t(`${detailPrefix}.scheduledWindow`)}
              </span>
            </div>
          </div>

          {/* Optional Fee Breakdown */}
          {detail?.feeBreakdown && detail.feeBreakdown.length > 0 && (
            <div className="space-y-2.5 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-4">
              <h3 className="msw-subheading text-sm font-semibold text-[var(--color-text-primary)]">
                {t('customerNotifications.drawer.feeSummaryTitle')}
              </h3>
              <dl className="space-y-2">
                {detail.feeBreakdown.map((row) => (
                  <div
                    key={row.labelKey}
                    className={`flex items-center justify-between gap-3 text-sm ${
                      row.isTotal
                        ? 'border-t border-[var(--color-divider)] pt-2.5 font-semibold text-[var(--color-text-primary)]'
                        : 'text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <dt>{t(`${detailPrefix}.${row.labelKey}`)}</dt>
                    <dd
                      className={`msw-num ${
                        row.isTotal ? 'text-[var(--color-primary-text)]' : ''
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Optional Progress Timeline */}
          {detail?.timeline && detail.timeline.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-4">
              <h3 className="msw-subheading text-sm font-semibold text-[var(--color-text-primary)]">
                {t('customerNotifications.drawer.timelineTitle')}
              </h3>
              <ol className="space-y-3">
                {detail.timeline.map((step) => (
                  <li
                    key={step.labelKey}
                    className="flex items-start justify-between gap-3 text-sm"
                  >
                    <div className="flex items-start gap-2.5">
                      {step.done ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                          aria-hidden="true"
                        />
                      ) : step.current ? (
                        <span className="mt-1.5 inline-flex shrink-0">
                          <StatusDot size="sm" />
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)]"
                        />
                      )}
                      <span
                        className={
                          step.current
                            ? 'font-semibold text-[var(--color-text-primary)]'
                            : step.done
                              ? 'text-[var(--color-text-secondary)]'
                              : 'text-[var(--color-text-muted)]'
                        }
                      >
                        {t(`${detailPrefix}.${step.labelKey}`)}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-[var(--color-text-subtle)]">
                      {t(`${detailPrefix}.${step.timeKey}`)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Demo / Integration Notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)] p-3.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <p>{t(`${detailPrefix}.demoNotice`)}</p>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="flex flex-col gap-2.5 border-t border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {t('customerNotifications.drawer.close')}
          </Button>

          <Button
            variant="primary"
            size="sm"
            disabled={detail?.isOfferAction && isOfferConfirmed}
            onClick={handlePrimaryAction}
            className="w-full sm:w-auto"
          >
            {detail?.isOfferAction && isOfferConfirmed && (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {detail?.isOfferAction && isOfferConfirmed
                ? t('customerNotifications.drawer.confirmedInDemo')
                : primaryCtaLabel}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default NotificationDetailDrawer;
