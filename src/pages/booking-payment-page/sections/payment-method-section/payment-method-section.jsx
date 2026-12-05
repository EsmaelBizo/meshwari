import { useCallback, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Info, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import { useSubmitTaskPaymentProof } from '../../../../hooks/payments/use-payments';
import { formatCurrency } from '../../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../../services/api/error-handler';
import { markTaskPaymentPending } from '../../../../utils/pending-payments';
import { PAYMENT_METHODS } from '../../data/booking-payment-data';
import ShamCashPanel from './components/sham-cash-panel';

export function PaymentMethodSection({
  booking,
  pendingPaymentState = null,
  onPaymentSubmitted,
  onTrackBooking,
  onPayLater,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const submitPaymentMutation = useSubmitTaskPaymentProof(booking?.taskId);

  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptError, setReceiptError] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [submission, setSubmission] = useState(null);
  const accountNumber = String(booking?.shamCashWallet?.accountNumber || '').trim();
  const hasPaymentAccount = Boolean(accountNumber) && accountNumber !== '—';

  const formatLocalTime = useCallback(
    (isoString) => {
      const date = isoString ? new Date(isoString) : new Date();
      if (Number.isNaN(date.getTime())) return '—';
      try {
        const locale =
          i18n.resolvedLanguage === 'ar'
            ? 'ar-EG-u-ca-gregory-nu-latn'
            : 'en-US';
        return new Intl.DateTimeFormat(locale, {
          hour: 'numeric',
          minute: '2-digit',
        }).format(date);
      } catch {
        return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      }
    },
    [i18n.resolvedLanguage]
  );

  const activeSubmission = useMemo(() => {
    if (submission) return submission;
    if (pendingPaymentState?.isPendingApproval) {
      const p = pendingPaymentState.payment || {};
      return {
        id: p.paymentId || p.id || null,
        method: PAYMENT_METHODS.SHAM_CASH,
        bookingReference: p.bookingReference || booking?.bookingReference || '',
        amount: booking?.totalAmount ?? p.amount ?? 0,
        receiptFileName: p.receiptFileName || '',
        transferReference: p.transferReference || null,
        submittedAt: formatLocalTime(p.submittedAtIso || p.createdAt),
        status: p.status || 'PENDING',
      };
    }
    return null;
  }, [
    booking?.bookingReference,
    booking?.totalAmount,
    formatLocalTime,
    pendingPaymentState,
    submission,
  ]);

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
        submittedAt: formatLocalTime(created?.createdAt),
        status: created?.status || 'PENDING',
      };
      setSubmission(payload);
      onPaymentSubmitted?.(payload, booking);
    } catch (error) {
      if (error?.statusCode === 409 && booking?.taskId) {
        const nowIso = new Date().toISOString();
        const fallbackPayload = {
          id: null,
          method: PAYMENT_METHODS.SHAM_CASH,
          bookingReference: booking.bookingReference,
          amount: booking.totalAmount,
          receiptFileName: receiptFile.name,
          transferReference: transferReference.trim() || null,
          submittedAt: formatLocalTime(nowIso),
          status: 'PENDING',
        };
        markTaskPaymentPending(booking.taskId, {
          bookingReference: booking.bookingReference,
          transferReference: transferReference.trim(),
          receiptFileName: receiptFile.name,
          submittedAtIso: nowIso,
        });
        setSubmission(fallbackPayload);
        setReceiptError('');
        return;
      }
      setReceiptError(getLocalizedApiErrorMessage(error, t));
    }
  };

  if (activeSubmission) {
    return (
      <Card as="section" padding="lg" aria-labelledby="payment-submitted-heading">
        <div className="flex flex-col items-start gap-4 border-b border-[var(--color-divider)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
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
              {activeSubmission.bookingReference}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]/55 px-4 py-3">
            <dt className="text-xs font-medium text-[var(--color-text-muted)]">
              {t('bookingPayment.submission.amountLabel')}
            </dt>
            <dd className="mt-1 font-display text-sm font-bold text-[var(--color-primary-text)] msw-num">
              {formatCurrency(activeSubmission.amount, { language: i18n.language })}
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
              <span>{activeSubmission.submittedAt}</span>
            </dd>
          </div>
          {activeSubmission.transferReference && (
            <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]/55 px-4 py-3 sm:col-span-2">
              <dt className="text-xs font-medium text-[var(--color-text-muted)]">
                {t('bookingPayment.submission.transferReferenceLabel')}
              </dt>
              <dd dir="ltr" className="mt-1 font-mono text-sm font-semibold text-[var(--color-text-primary)] msw-ltr-isolate">
                {activeSubmission.transferReference}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-3.5 text-xs leading-relaxed text-[var(--color-text-primary)]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]" aria-hidden="true" />
          <p>{t('bookingPayment.submission.awaitingApprovalNotice')}</p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            {onTrackBooking && (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => onTrackBooking(activeSubmission, booking)}
              >
                {t('bookingPayment.actions.trackBooking')}
              </Button>
            )}
            {onPayLater && (
              <Button type="button" variant="outline" size="md" onClick={onPayLater}>
                {t('bookingPayment.actions.backToBookings')}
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

      {pendingPaymentState?.isRejected && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] p-3.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {t('bookingPayment.methods.shamCash.rejectedTitle')}
            </p>
            <p className="mt-0.5 text-xs">
              {pendingPaymentState.rejectionReason ||
                t('bookingPayment.methods.shamCash.rejectedBody')}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-6">
        <ShamCashPanel
          booking={booking}
          hasPaymentAccount={hasPaymentAccount}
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
            disabled={submitPaymentMutation.isPending || !hasPaymentAccount}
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
