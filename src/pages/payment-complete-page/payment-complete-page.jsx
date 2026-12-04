import { useTranslation } from 'react-i18next';
import Reveal from '../../components/shared/reveal';
import { DEFAULT_PAYMENT_RECEIPT } from './data/payment-complete-data';
import { usePaymentReview } from './hooks/use-payment-review';
import PaymentStatusBanner from './sections/payment-status-banner/payment-status-banner';
import ReceiptSummarySection from './sections/receipt-summary-section/receipt-summary-section';
import ReviewExperienceSection from './sections/review-experience-section/review-experience-section';
import {
  PaymentCompleteEmptyState,
  PaymentCompleteErrorState,
  PaymentCompleteLoadingState,
} from './sections/state-views/payment-complete-states';

/**
 * PaymentCompletePage — Customer post-payment confirmation, receipt summary,
 * and optional assistant review interface rendered inside CustomerLayout.
 */
export function PaymentCompletePage({
  bookingId,
  receipt = DEFAULT_PAYMENT_RECEIPT,
  isLoading = false,
  error = null,
  onRetry,
  onSubmitReview,
  onSkipReview,
  onDownloadReceipt,
  onNavigate,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const {
    rating,
    comment,
    validationError,
    reviewStatus,
    submittedReview,
    handleRatingChange,
    handleCommentChange,
    handleSubmit,
    handleSkip,
    handleReopenForm,
  } = usePaymentReview({ onSubmitReview, onSkipReview });

  const resolvedReceipt =
    receipt && bookingId
      ? { ...receipt, bookingReference: bookingId }
      : receipt;

  const statusLabel = resolvedReceipt?.statusKey
    ? t(resolvedReceipt.statusKey)
    : resolvedReceipt?.status || t('common:status.paid');

  const paymentDate = resolvedReceipt?.paymentDateKey
    ? t(resolvedReceipt.paymentDateKey)
    : resolvedReceipt?.paymentDate;

  return (
    <div id="top" className="bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <div className="msw-container py-5 sm:py-6 lg:py-7">
        <header className="mb-6 sm:mb-7">
          <h1 className="msw-page-title">{t('dashboard:paymentComplete.page.title')}</h1>
        </header>

        {isLoading ? (
          <PaymentCompleteLoadingState />
        ) : error ? (
          <PaymentCompleteErrorState
            message={typeof error === 'string' ? error : error?.message}
            onRetry={onRetry}
          />
        ) : !resolvedReceipt ? (
          <PaymentCompleteEmptyState onNavigate={onNavigate} />
        ) : (
          <div className="space-y-6">
            <Reveal delay={0}>
              <PaymentStatusBanner
                receiptNumber={resolvedReceipt.receiptNumber}
                paymentDate={paymentDate}
                statusLabel={statusLabel}
              />
            </Reveal>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-7">
              <Reveal delay={1} className="lg:col-span-7 xl:col-span-8">
                <ReviewExperienceSection
                  receipt={resolvedReceipt}
                  rating={rating}
                  comment={comment}
                  validationError={validationError}
                  reviewStatus={reviewStatus}
                  submittedReview={submittedReview}
                  onRatingChange={handleRatingChange}
                  onCommentChange={handleCommentChange}
                  onSubmit={handleSubmit}
                  onSkip={handleSkip}
                  onReopenForm={handleReopenForm}
                  onNavigate={onNavigate}
                />
              </Reveal>

              <Reveal delay={2} className="lg:col-span-5 xl:col-span-4">
                <ReceiptSummarySection
                  receipt={resolvedReceipt}
                  onDownloadReceipt={onDownloadReceipt}
                />
              </Reveal>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PaymentCompletePage;
