import { useState } from 'react';
import { CheckCircle2, Clock, RotateCcw, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import { useSubmitTaskPaymentProof } from '../../../../hooks/payments/use-payments';
import { formatCurrency } from '../../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../../services/api/error-handler';
import { PAYMENT_METHODS } from '../../data/booking-payment-data';
import ShamCashPanel from './components/sham-cash-panel';

export function PaymentMethodSection({
  booking,
  onPaymentSubmitted,
  onPayLater,
  onViewConfirmation,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const submitPaymentMutation = useSubmitTaskPaymentProof(booking?.taskId);

  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptError, setReceiptError] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [submission, setSubmission] = useState(null);

  const formatLocalTime = () => {
    try {
      const locale = i18n.resolvedLanguage === 'ar' ? 'ar-EG-u-ca-gregory-nu-latn' : 'en-US';
      return new Intl.DateTimeFormat(locale, {
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date());
    } catch {
      return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!receiptFile) {
      setReceiptError(t('bookingPayment.methods.shamCash.upload.errorMissing'));
      return;
    }

    if (!booking?.taskId) {
      setReceiptError(t('common:errors.validation'));
      return;
    }

    try {
      const created = await submitPaymentMutation.mutateAsync({
        proof: receiptFile,
        transferReference: transferReference.trim(),
      });

      const payload = {
        id: created?.id,
        method: PAYMENT_METHODS.SHAM_CASH,
        bookingReference: booking.bookingReference,
        amount: booking.totalAmount,
        receiptFileName: receiptFile.name,
        transferReference: transferReference.trim() || null,
        submittedAt: formatLocalTime(),
        status: created?.status || 'PENDING',
        isDemo: false,
      };
      setSubmission(payload);
      onPaymentSubmitted?.(payload);
    } catch (error) {
      setReceiptError(getLocalizedApiErrorMessage(error, t));
    }
  };

  if (submission) {
    return (
      <Card as="section" padding="lg" aria-labelledby="payment-submitted-heading">
        <div className="flex flex-col items-start gap-4 border-b border-[var(--color-divider)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 id="payment-submitted-heading" className="msw-card-title">
                {t('bookingPayment.submission.shamCashTitle')}
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {t('bookingPayment.submission.shamCashSubtitle')}
              </p>
            </div>
          </div>

          <Badge intent="warning" size="md" dot>
            {t('bookingPayment.submission.pendingReviewBadge')}
          </Badge>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]/55 px-4 py-3">
            <dt className="text-xs font-medium text-[var(--color-text-muted)]">
              {t('bookingPayment.submission.bookingRefLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 font-display text-sm font-bold text-[var(--color-text-primary)] msw-ltr-isolate">
              {submission.bookingReference}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]/55 px-4 py-3">
            <dt className="text-xs font-medium text-[var(--color-text-muted)]">
              {t('bookingPayment.submission.amountLabel')}
            </dt>
            <dd className="mt-1 font-display text-sm font-bold text-[var(--color-primary-text)] msw-num">
              {formatCurrency(submission.amount, { language: i18n.language })}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]/55 px-4 py-3">
            <dt className="text-xs font-medium text-[var(--color-text-muted)]">
              {t('bookingPayment.submission.methodLabel')}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
              {t('bookingPayment.submission.shamCashMethodValue')}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]/55 px-4 py-3">
            <dt className="text-xs font-medium text-[var(--color-text-muted)]">
              {t('bookingPayment.submission.submittedAtLabel')}
            </dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text-primary)]">
              <Clock className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
              <span>{submission.submittedAt}</span>
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSubmission(null)}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('bookingPayment.submission.editSubmission')}</span>
          </Button>

          <div className="flex flex-wrap items-center gap-2.5">
            {onPayLater && (
              <Button type="button" variant="outline" size="md" onClick={onPayLater}>
                {t('bookingPayment.actions.backToBookings')}
              </Button>
            )}
            {onViewConfirmation && (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => onViewConfirmation(booking)}
              >
                {t('bookingPayment.actions.viewConfirmation')}
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card as="section" padding="lg" aria-labelledby="payment-method-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="payment-method-heading" className="msw-card-title">
              {t('bookingPayment.methods.shamCash.title')}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              {t('bookingPayment.methods.shamCash.description')}
            </p>
          </div>
        </div>
        <Badge intent="primary" size="sm">
          {t('bookingPayment.methods.shamCash.badge')}
        </Badge>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-6">
        <ShamCashPanel
          booking={booking}
          receiptFile={receiptFile}
          receiptError={receiptError}
          transferReference={transferReference}
          onReceiptChange={(file) => {
            setReceiptFile(file);
            setReceiptError('');
          }}
          onReceiptError={(err) => setReceiptError(err)}
          onTransferReferenceChange={setTransferReference}
        />

        <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-divider)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          {onPayLater && (
            <Button type="button" variant="outline" size="md" onClick={onPayLater}>
              {t('bookingPayment.actions.payLater')}
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitPaymentMutation.isPending}
            disabled={submitPaymentMutation.isPending}
            className="sm:ms-auto"
          >
            {t('bookingPayment.actions.submitProof')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default PaymentMethodSection;
