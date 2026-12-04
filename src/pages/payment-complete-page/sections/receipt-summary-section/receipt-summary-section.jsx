import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import { formatCurrency } from '../../../../i18n/formatters';
import { downloadReceiptFile } from '../../utils/receipt-download';

/**
 * Payment receipt summary card with itemized cost breakdown, booking reference copy,
 * and client-side receipt download.
 */
export function ReceiptSummarySection({ receipt, onDownloadReceipt }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const [downloadFeedback, setDownloadFeedback] = useState('');
  const [copiedRef, setCopiedRef] = useState(false);
  const feedbackTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const currency = receipt?.currency || 'USD';

  const statusLabel = receipt?.statusKey
    ? t(receipt.statusKey)
    : receipt?.status || t('common:status.paid');

  const serviceName = receipt?.serviceNameKey
    ? t(receipt.serviceNameKey)
    : receipt?.serviceName;

  const paymentDate = receipt?.paymentDateKey
    ? t(receipt.paymentDateKey)
    : receipt?.paymentDate;

  const previewNote = receipt?.previewNoteKey
    ? t(receipt.previewNoteKey)
    : receipt?.previewNote;

  const handleCopyReference = async () => {
    if (!receipt?.bookingReference || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(receipt.bookingReference);
      setCopiedRef(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Silently ignore clipboard restrictions
    }
  };

  const handleDownload = () => {
    if (typeof onDownloadReceipt === 'function') {
      onDownloadReceipt(receipt);
      setDownloadFeedback(t('dashboard:paymentComplete.receipt.downloadRequestedFeedback'));
    } else {
      const result = downloadReceiptFile(receipt, {
        t,
        language: i18n.resolvedLanguage,
      });
      setDownloadFeedback(
        result.ok
          ? t('dashboard:paymentComplete.receipt.downloadedFeedback')
          : result.error
      );
    }

    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setDownloadFeedback('');
    }, 3000);
  };

  const isDownloaded =
    downloadFeedback === t('dashboard:paymentComplete.receipt.downloadedFeedback');

  return (
    <Card
      as="aside"
      padding="lg"
      aria-labelledby="receipt-summary-heading"
      className="lg:sticky lg:top-24"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="receipt-summary-heading" className="msw-card-title">
            {t('dashboard:paymentComplete.receipt.title')}
          </h2>
          <p className="mt-1 text-xs sm:text-[13px] text-[var(--color-text-muted)]">
            {t('dashboard:paymentComplete.receipt.subtitle')}
          </p>
        </div>

        <Badge intent="success" size="md">
          {statusLabel}
        </Badge>
      </div>

      {/* Booking Metadata */}
      <dl className="mt-6 space-y-3.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--color-text-muted)]">
            {t('dashboard:paymentComplete.receipt.bookingReference')}
          </dt>
          <dd className="flex items-center gap-1.5 font-semibold text-[var(--color-text-primary)] tabular-nums">
            <span dir="ltr" className="msw-ltr-isolate">
              {receipt?.bookingReference}
            </span>
            <button
              type="button"
              onClick={handleCopyReference}
              aria-label={
                copiedRef
                  ? t('dashboard:paymentComplete.receipt.copiedRefAria')
                  : t('dashboard:paymentComplete.receipt.copyRefAria')
              }
              title={
                copiedRef
                  ? t('dashboard:paymentComplete.receipt.copiedTitle')
                  : t('dashboard:paymentComplete.receipt.copyRefTitle')
              }
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              {copiedRef ? (
                <Check className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--color-text-muted)]">
            {t('dashboard:paymentComplete.receipt.service')}
          </dt>
          <dd className="text-end font-semibold text-[var(--color-text-primary)]">
            {serviceName}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--color-text-muted)]">
            {t('dashboard:paymentComplete.receipt.assistant')}
          </dt>
          <dd className="text-end font-semibold text-[var(--color-text-primary)]">
            {receipt?.assistant?.name}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--color-text-muted)]">
            {t('dashboard:paymentComplete.receipt.paymentDate')}
          </dt>
          <dd className="text-end font-semibold text-[var(--color-text-primary)]">
            {paymentDate}
          </dd>
        </div>
      </dl>

      <div className="my-5 border-t border-[var(--color-divider)]" />

      {/* Itemized Costs */}
      <dl className="space-y-4">
        {(receipt?.lineItems || []).map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-3">
            <dt className="min-w-0">
              <span className="block text-sm font-medium text-[var(--color-text-primary)]">
                {item.labelKey ? t(`dashboard:${item.labelKey}`) : item.label}
              </span>
              {(item.descriptionKey || item.description) && (
                <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                  {item.descriptionKey
                    ? t(`dashboard:${item.descriptionKey}`)
                    : item.description}
                </span>
              )}
            </dt>
            <dd className="shrink-0 text-sm font-semibold tabular-nums text-[var(--color-text-primary)] msw-num">
              {formatCurrency(item.amount, {
                language: i18n.resolvedLanguage,
                currency,
              })}
            </dd>
          </div>
        ))}
      </dl>

      {/* Total Paid */}
      <div className="mt-6 flex items-baseline justify-between gap-3 border-t border-[var(--color-divider)] pt-5">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          {t('dashboard:paymentComplete.receipt.totalPaid')}
        </span>
        <span className="font-display text-[28px] sm:text-[32px] font-bold leading-none tracking-[-0.03em] text-[var(--color-primary-text)] tabular-nums msw-num">
          {formatCurrency(receipt?.totalPaid, {
            language: i18n.resolvedLanguage,
            currency,
          })}
        </span>
      </div>

      {previewNote && (
        <p className="mt-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
          {previewNote}
        </p>
      )}

      {/* Download Action */}
      <div className="mt-5">
        <Button
          type="button"
          variant="outline"
          size="md"
          fullWidth
          onClick={handleDownload}
        >
          {isDownloaded ? (
            <>
              <Check className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
              <span>{t('dashboard:paymentComplete.receipt.downloadedFeedback')}</span>
            </>
          ) : (
            <>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t('dashboard:paymentComplete.receipt.downloadCta')}</span>
            </>
          )}
        </Button>

        <div aria-live="polite" className="sr-only">
          {downloadFeedback}
        </div>
      </div>
    </Card>
  );
}

export default ReceiptSummarySection;
