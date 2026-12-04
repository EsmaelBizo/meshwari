import { useTranslation } from 'react-i18next';
import { formatDate, formatNumber } from '../../../../../i18n/formatters';
import StarRating from '../../../components/star-rating';

const AVATAR_TONES = {
  teal: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
  blue: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
  lime: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]',
};

/**
 * Individual customer review item.
 */
export function ReviewCard({ review }) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const avatarTone = AVATAR_TONES[review.avatarTone] || AVATAR_TONES.teal;
  const isHighRating = review.rating >= 4;

  const formattedRating = formatNumber(review.rating, {
    language: i18n.language,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const formattedDate = review.timestamp
    ? formatDate(`${review.timestamp}T12:00:00`, { language: i18n.language })
    : review.date;
  const serviceLabel = t(
    `assistantProfile.mockData.services.${review.serviceId}.title`,
    { defaultValue: review.serviceLabel }
  );
  const comment = t(`assistantProfile.mockData.reviews.${review.id}.comment`, {
    defaultValue: review.comment,
  });

  return (
    <article className="py-5 first:pt-2 last:pb-1">
      <div className="flex items-start gap-3.5">
        <div
          aria-hidden="true"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarTone}`}
        >
          {review.authorInitials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h3 className="font-display text-sm font-semibold text-[var(--color-text-primary)]">
              {review.authorName}
            </h3>
            <time
              dateTime={review.timestamp}
              className="text-xs text-[var(--color-text-muted)]"
            >
              {formattedDate}
            </time>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <StarRating rating={review.rating} size="xs" />

            <span
              className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                isHighRating
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]'
                  : 'bg-[var(--color-info-bg)] text-[var(--color-info)]'
              }`}
            >
              {formattedRating}
            </span>

            <span className="inline-flex items-center rounded-md bg-[var(--color-background-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-text-primary)]">
              {serviceLabel}
            </span>
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {comment}
          </p>
        </div>
      </div>
    </article>
  );
}

export default ReviewCard;
