import { AlertCircle, CheckCircle2, Info, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getPersonDisplayName } from '../../../../components/auth/auth-navigation';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import {
  RATING_LABEL_KEYS,
  REVIEW_COMMENT_MAX_LENGTH,
} from '../../data/payment-complete-data';
import AssistantSummaryCard from './components/assistant-summary-card';
import StarRatingInput from './components/star-rating-input';

/**
 * Optional post-payment assistant review card.
 */
export function ReviewExperienceSection({
  receipt,
  rating,
  comment,
  validationError,
  reviewStatus,
  submittedReview,
  onRatingChange,
  onCommentChange,
  onSubmit,
  onSkip,
  onReopenForm,
  onNavigate,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const assistant = receipt?.assistant;
  const isSubmitting = reviewStatus === 'submitting';
  const remainingChars = REVIEW_COMMENT_MAX_LENGTH - comment.length;

  const serviceName = receipt?.serviceNameKey
    ? t(receipt.serviceNameKey.replace(/^dashboard:/, ''))
    : receipt?.serviceName;

  return (
    <Card as="section" padding="lg" aria-labelledby="review-experience-heading">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="review-experience-heading" className="msw-card-title">
            {t('dashboard:paymentComplete.review.heading', {
              name: assistant?.name || '',
            })}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {t('dashboard:paymentComplete.review.subtitle')}
          </p>
        </div>

        <Badge intent="primary" size="md">
          {t('dashboard:paymentComplete.review.optionalBadge')}
        </Badge>
      </div>

      {/* Assistant Summary */}
      <div className="mt-5">
        <AssistantSummaryCard
          assistant={assistant}
          serviceName={serviceName}
          bookingReference={receipt?.bookingReference}
        />
      </div>

      {/* Submitted Confirmation State */}
      {reviewStatus === 'submitted' && submittedReview && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success)]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="msw-subheading text-base font-bold text-[var(--color-text-primary)]">
                  {t('dashboard:paymentComplete.review.submitted.title')}
                </h3>
                <Badge intent="neutral" size="sm">
                  {t('dashboard:paymentComplete.review.submitted.localPreviewBadge')}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {t('dashboard:paymentComplete.review.submitted.body', {
                  name: assistant?.name,
                  time: submittedReview.submittedAt,
                })}
              </p>

              <div className="mt-4 rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-4">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      aria-hidden="true"
                      className={`h-4 w-4 ${
                        star <= submittedReview.rating
                          ? 'fill-[var(--color-accent)] text-[var(--color-accent-text)]'
                          : 'fill-[var(--color-border)] text-[var(--color-border)]'
                      }`}
                    />
                  ))}
                  <span className="ms-1.5 text-xs font-semibold text-[var(--color-text-primary)] msw-num">
                    {submittedReview.rating}/5 &middot;{' '}
                    {t(`dashboard:${RATING_LABEL_KEYS[submittedReview.rating]}`)}
                  </span>
                </div>

                {submittedReview.comment ? (
                  <p className="mt-2.5 whitespace-pre-wrap break-words text-sm text-[var(--color-text-secondary)]">
                    {submittedReview.comment}
                  </p>
                ) : (
                  <p className="mt-2 text-xs italic text-[var(--color-text-muted)]">
                    {t('dashboard:paymentComplete.review.submitted.noComment')}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onNavigate?.('my-booking')}
                  className="w-full sm:w-auto"
                >
                  {t('dashboard:paymentComplete.review.submitted.backToBookings')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onReopenForm}
                  className="w-full sm:w-auto text-[var(--color-primary-text)]"
                >
                  {t('dashboard:paymentComplete.review.submitted.editReview')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Skipped State */}
      {reviewStatus === 'skipped' && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] p-5"
        >
          <h3 className="msw-subheading text-base font-bold text-[var(--color-text-primary)]">
            {t('dashboard:paymentComplete.review.skipped.title')}
          </h3>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {t('dashboard:paymentComplete.review.skipped.body', {
              name: assistant?.name,
            })}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigate?.('my-booking')}
              className="w-full sm:w-auto"
            >
              {t('dashboard:paymentComplete.review.skipped.goToBookings')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onReopenForm}
              className="w-full sm:w-auto text-[var(--color-primary-text)]"
            >
              {t('dashboard:paymentComplete.review.skipped.writeInstead')}
            </Button>
          </div>
        </div>
      )}

      {/* Interactive Review Form */}
      {(reviewStatus === 'idle' || reviewStatus === 'submitting') && (
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
          {/* Star Rating */}
          <div>
            <span className="mb-3 block text-sm font-semibold text-[var(--color-text-primary)]">
              {t('dashboard:paymentComplete.review.overallLabel')}
            </span>
            <StarRatingInput
              value={rating}
              onChange={onRatingChange}
              disabled={isSubmitting}
              hasError={Boolean(validationError)}
              describedBy={validationError ? 'review-rating-error' : undefined}
            />
            {validationError && (
              <p
                id="review-rating-error"
                role="alert"
                className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </p>
            )}
          </div>

          {/* Optional Comment */}
          <div>
            <label
              htmlFor="payment-review-comment"
              className="block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {t('dashboard:paymentComplete.review.commentLabel')}{' '}
              <span className="font-normal text-[var(--color-text-muted)]">
                ({t('common:actions.optional')})
              </span>
            </label>
            <textarea
              id="payment-review-comment"
              name="comment"
              rows={4}
              value={comment}
              disabled={isSubmitting}
              maxLength={REVIEW_COMMENT_MAX_LENGTH}
              onChange={(event) => onCommentChange(event.target.value)}
              placeholder={t('dashboard:paymentComplete.review.commentPlaceholder')}
              aria-describedby="review-comment-help"
              className="mt-2.5 block w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 disabled:cursor-not-allowed disabled:bg-[var(--color-disabled-bg)]"
            />
            <div
              id="review-comment-help"
              className="mt-2 flex items-center justify-between gap-2 text-xs text-[var(--color-text-muted)]"
            >
              <span>{t('dashboard:paymentComplete.review.commentHelp')}</span>
              <span
                className={`tabular-nums msw-num ${
                  remainingChars <= 40
                    ? 'font-semibold text-[var(--color-primary-text)]'
                    : ''
                }`}
              >
                {comment.length}/{REVIEW_COMMENT_MAX_LENGTH}
              </span>
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-3.5 py-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
            <p>
              {t('dashboard:paymentComplete.review.privacyNotice', {
                name:
                  getPersonDisplayName(assistant, '') ||
                  t('dashboard:paymentComplete.review.privacyFallbackName'),
              })}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              className="w-full sm:w-auto"
            >
              {isSubmitting
                ? t('dashboard:paymentComplete.review.submittingCta')
                : t('dashboard:paymentComplete.review.submitCta')}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="lg"
              disabled={isSubmitting}
              onClick={onSkip}
              className="w-full sm:w-auto"
            >
              {t('dashboard:paymentComplete.review.skipCta')}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}

export default ReviewExperienceSection;
