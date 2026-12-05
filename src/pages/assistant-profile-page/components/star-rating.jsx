import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../../i18n/formatters';

const SIZE_CLASSES = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-[18px] w-[18px]',
};

/**
 * Accessible star rating visual indicator.
 */
export function StarRating({
  rating = 0,
  maxStars = 5,
  size = 'sm',
  className = '',
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const filledCount = Math.round(rating);
  const iconSize = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  const formattedRating = formatNumber(rating, {
    language: i18n.language,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const formattedMax = formatNumber(maxStars, { language: i18n.language });

  return (
    <div
      className={`inline-flex items-center gap-0.5 ${className}`}
      role="img"
      aria-label={t('assistantProfile.starRating.ariaLabel', {
        rating: formattedRating,
        maxStars: formattedMax,
      })}
    >
      {Array.from({ length: maxStars }, (_, index) => {
        const isFilled = index < filledCount;
        return (
          <Star
            key={index}
            aria-hidden="true"
            className={`${iconSize} ${
              isFilled
                ? 'fill-[#F5B400] text-[#F5B400]'
                : 'fill-[var(--color-surface-muted)] text-[var(--color-border)]'
            }`}
          />
        );
      })}
    </div>
  );
}

export default StarRating;
