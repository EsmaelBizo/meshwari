import { useState } from 'react';
import { Check, Copy, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../../components/ui/badge';
import { formatCurrency } from '../../../../../i18n/formatters';
import QrPreviewCard from './qr-preview-card';
import ReceiptUploadField from './receipt-upload-field';

export function ShamCashPanel({
  booking,
  hasPaymentAccount,
  receiptFile,
  receiptError,
  transferReference,
  onReceiptChange,
  onReceiptError,
  onTransferReferenceChange,
}) {
  const { t, i18n } = useTranslation('dashboard');
  const [copiedField, setCopiedField] = useState(null);

  const handleCopy = async (value, fieldKey) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((current) => (current === fieldKey ? null : current));
      }, 2400);
    } catch {
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((current) => (current === fieldKey ? null : current));
      }, 2400);
    }
  };

  const formattedTotal = formatCurrency(booking.totalAmount, {
    language: i18n.resolvedLanguage,
    currency: booking.currency || 'USD',
  });

  const accountHolder = booking.shamCashWallet.accountHolderKey
    ? t(booking.shamCashWallet.accountHolderKey)
    : booking.shamCashWallet.accountHolder;

  if (!hasPaymentAccount) {
    return (
      <div
        role="status"
        className="mt-4 flex items-start gap-3 rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-4 text-sm text-[var(--color-text-primary)]"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warning)]" aria-hidden="true" />
        <p>{t('bookingPayment.methods.shamCash.destinationUnavailable')}</p>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-5 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] p-4 sm:p-5">
      {booking.shamCashWallet.isDemoAccount && (
        <div
          role="note"
          className="rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-3.5 text-sm text-[var(--color-text-primary)]"
        >
          {t('bookingPayment.methods.shamCash.trainingModeNotice')}
        </div>
      )}

      {/* Step 1 header */}
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary-text)] msw-num">
          1
        </span>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[minmax(0,1fr)_168px]">
          <h3 className="msw-subheading text-[15px] font-bold text-[var(--color-text-primary)]">
            {t('bookingPayment.methods.shamCash.stepTitle')}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            {t('bookingPayment.methods.shamCash.stepSubtitle')}
          </p>
        </div>
      </div>

      <div>
        <div className="flex flex-col justify-between rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-4">
          <div className="pb-3.5">
            <p className="msw-eyebrow text-[11px] font-semibold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--color-text-subtle)]">
              {t('bookingPayment.methods.shamCash.accountHolderLabel')}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[var(--color-text-primary)]">
                {accountHolder}
              </span>
              {booking.shamCashWallet.isDemoAccount && (
                <Badge intent="warning" size="sm">
                  {t('bookingPayment.methods.shamCash.demoBadge')}
                </Badge>
              )}
            </div>
          </div>

          <div className="border-t border-[var(--color-divider)] pt-3.5">
            <p className="msw-eyebrow text-[11px] font-semibold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--color-text-subtle)]">
              {t('bookingPayment.methods.shamCash.accountNumberLabel')}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <span
                dir="ltr"
                className="msw-ltr-isolate font-mono text-sm sm:text-[15px] font-bold tracking-tight text-[var(--color-text-primary)] break-all"
              >
                {booking.shamCashWallet.accountNumber}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(booking.shamCashWallet.accountNumber, 'account')}
                aria-label={t('bookingPayment.methods.shamCash.copyAccountAria')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                  copiedField === 'account'
                    ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary-text)] hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)]'
                }`}
              >
                {copiedField === 'account' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('bookingPayment.methods.shamCash.copied')}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('bookingPayment.methods.shamCash.copy')}
                  </>
                )}
              </button>
            </div>
          </div>
          <QrPreviewCard />
        </div>
      </div>

      {/* Numbered transfer steps */}
      <ol className="space-y-2.5 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[11px] font-bold text-[var(--color-primary-text)] msw-num">
            1
          </span>
          <span>
            {t('bookingPayment.methods.shamCash.steps.step1Prefix')}{' '}
            <strong className="font-semibold text-[var(--color-text-primary)] msw-num">
              {formattedTotal}
            </strong>{' '}
            {t('bookingPayment.methods.shamCash.steps.step1Suffix')}
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[11px] font-bold text-[var(--color-primary-text)] msw-num">
            2
          </span>
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <span>
              {t('bookingPayment.methods.shamCash.steps.step2Prefix')}{' '}
              <strong
                dir="ltr"
                className="msw-ltr-isolate font-semibold text-[var(--color-text-primary)]"
              >
                {booking.bookingReference}
              </strong>{' '}
              {t('bookingPayment.methods.shamCash.steps.step2Suffix')}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(booking.bookingReference, 'reference')}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)] transition-colors hover:border-[var(--color-primary-border)] cursor-pointer"
            >
              {copiedField === 'reference' ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {t('bookingPayment.methods.shamCash.copiedRef')}
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  {t('bookingPayment.methods.shamCash.copyRef')}
                </>
              )}
            </button>
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[11px] font-bold text-[var(--color-primary-text)] msw-num">
            3
          </span>
          <span>{t('bookingPayment.methods.shamCash.steps.step3')}</span>
        </li>
      </ol>

      <div aria-live="polite" className="sr-only">
        {copiedField === 'account' && t('bookingPayment.methods.shamCash.accountCopiedSr')}
        {copiedField === 'reference' && t('bookingPayment.methods.shamCash.referenceCopiedSr')}
      </div>

      {/* Receipt upload field */}
      <ReceiptUploadField
        file={receiptFile}
        error={receiptError}
        onFileChange={onReceiptChange}
        onValidationError={onReceiptError}
      />

      {/* Optional transfer reference input */}
      <div>
        <label
          htmlFor="sham-cash-transfer-reference"
          className="block text-sm font-semibold text-[var(--color-text-primary)]"
        >
          {t('bookingPayment.methods.shamCash.referenceInput.label')}{' '}
          <span className="font-normal text-[var(--color-text-muted)]">
            {t('bookingPayment.methods.shamCash.referenceInput.optional')}
          </span>
        </label>
        <input
          id="sham-cash-transfer-reference"
          type="text"
          dir="ltr"
          value={transferReference}
          onChange={(event) => onTransferReferenceChange(event.target.value)}
          placeholder={t('bookingPayment.methods.shamCash.referenceInput.placeholder')}
          maxLength={64}
          className="mt-2 block min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
        />
      </div>

      {/* Safety tip */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-3.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[var(--color-text-primary)]">
            {t('bookingPayment.methods.shamCash.safetyTipLabel')}
          </strong>{' '}
          {t('bookingPayment.methods.shamCash.safetyTip')}
        </p>
      </div>
    </div>
  );
}

export default ShamCashPanel;
