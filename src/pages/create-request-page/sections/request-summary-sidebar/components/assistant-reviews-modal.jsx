import { useEffect } from 'react';
import { Loader2, ShieldCheck, Star, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getPersonDisplayName } from '../../../../../components/auth/auth-navigation';
import { useAssistantReviews } from '../../../../../hooks/reviews/use-reviews';
import { formatDate, formatNumber } from '../../../../../i18n/formatters';

export function AssistantReviewsModal({ isOpen, assistant, onClose }) {
  const { t, i18n } = useTranslation(['services', 'common']);

  const reviewsQuery = useAssistantReviews(
    assistant?.id,
    { page: 1, limit: 15 },
    { enabled: Boolean(isOpen && assistant?.id) }
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !assistant) return null;

  const reviews = reviewsQuery.data?.items || [];
  const completedCount = Number(assistant.completedTasks ?? assistant.completedJobs ?? 0) || 0;
  const formattedTasks = formatNumber(completedCount, {
    language: i18n.language,
  });
  const hasRating =
    assistant.rating !== null && Number.isFinite(Number(assistant.rating));
  const formattedRating = hasRating
    ? formatNumber(assistant.rating, {
        language: i18n.language,
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    : '—';
  const formattedReviewCount = formatNumber(
    assistant.reviewCount ?? reviews.length ?? 0,
    {
      language: i18n.language,
    }
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-reviews-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-lg)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] font-display text-sm font-bold text-[var(--color-primary-text)]">
              {assistant.initials}
            </span>
            <div>
              <h2
                id="assistant-reviews-title"
                className="flex items-center gap-1.5 font-display text-lg font-bold text-[var(--color-text-primary)]"
              >
                {assistant.fullName || assistant.name}
                {assistant.verified && (
                  <ShieldCheck
                    className="h-4 w-4 text-[var(--color-primary-text)]"
                    aria-label={t('createRequest.reviewsModal.verifiedAria')}
                  />
                )}
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t('createRequest.reviewsModal.tasksCompletedLine', {
                  count: formattedTasks,
                  defaultValue: `${formattedTasks} completed tasks`,
                })}
                {assistant.area ? ` · ${assistant.area}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('createRequest.reviewsModal.closeAria')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Rating badge summary */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--color-divider)] bg-[var(--meshwari-surface-subtle)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Star
              className="h-5 w-5 fill-[#F59E0B] text-[#F59E0B]"
              aria-hidden="true"
            />
            <span className="font-display text-xl font-bold text-[var(--color-text-primary)]">
              {formattedRating}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              {t('createRequest.reviewsModal.basedOnReviews', {
                count: formattedReviewCount,
              })}
            </span>
          </div>
          {hasRating && Number(assistant.rating) >= 4.5 && (
            <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
              {t('createRequest.reviewsModal.topRated')}
            </span>
          )}
        </div>

        {/* Recent reviews */}
        <div className="mt-4 max-h-[300px] overflow-y-auto pe-0.5">
          {reviewsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t('common:states.loading', { defaultValue: 'Loading...' })}</span>
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--color-border)] py-8 text-center text-sm text-[var(--color-text-muted)]">
              {t('createRequest.reviewsModal.noReviews', {
                defaultValue: 'No customer reviews yet.',
              })}
            </div>
          ) : (
            <ul className="space-y-3">
              {reviews.map((review) => {
                const formattedReviewRating = formatNumber(review.rating ?? 0, {
                  language: i18n.language,
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                });
                const formattedDate = review.createdAt
                  ? formatDate(review.createdAt, {
                      language: i18n.language,
                    })
                  : '';
                const authorName =
                  getPersonDisplayName(review.client, '') ||
                  t('common:roles.client', { defaultValue: 'Customer' });

                return (
                  <li
                    key={review.id}
                    className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {authorName}
                      </span>
                      {formattedDate && (
                        <span className="text-xs text-[var(--color-text-muted)]">
                          {formattedDate}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#D97706]">
                      <Star
                        className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]"
                        aria-hidden="true"
                      />
                      {formattedReviewRating}
                    </div>
                    {review.comment && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {review.comment}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default AssistantReviewsModal;
