import { useRef, useState } from 'react';
import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RATING_LABEL_KEYS } from '../../../data/payment-complete-data';

const STAR_VALUES = [1, 2, 3, 4, 5];

/**
 * Accessible 5-star rating selector with hover preview, RTL-aware keyboard arrow navigation,
 * and Meshwari semantic theme tokens.
 */
export function StarRatingInput({
  value = 0,
  onChange,
  disabled = false,
  hasError = false,
  describedBy,
}) {
  const { t, i18n } = useTranslation('dashboard');
  const [hoveredValue, setHoveredValue] = useState(0);
  const buttonRefs = useRef([]);
  const isRtl = i18n.dir() === 'rtl';

  const displayValue = hoveredValue || value;

  const focusStar = (starValue) => {
    const target = buttonRefs.current[starValue - 1];
    if (target) {
      target.focus();
    }
  };

  const handleKeyDown = (event, starValue) => {
    if (disabled) return;

    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    if (event.key === nextKey || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = starValue < 5 ? starValue + 1 : 1;
      onChange(next);
      focusStar(next);
    } else if (event.key === prevKey || event.key === 'ArrowDown') {
      event.preventDefault();
      const prev = starValue > 1 ? starValue - 1 : 5;
      onChange(prev);
      focusStar(prev);
    } else if (event.key === 'Home') {
      event.preventDefault();
      onChange(1);
      focusStar(1);
    } else if (event.key === 'End') {
      event.preventDefault();
      onChange(5);
      focusStar(5);
    }
  };

  return (
    <div>
      <div
        role="radiogroup"
        aria-label={t('paymentComplete.review.ratingGroupLabel')}
        aria-invalid={hasError ? 'true' : 'false'}
        aria-describedby={describedBy}
        onMouseLeave={() => setHoveredValue(0)}
        className="grid grid-cols-5 gap-2 sm:flex sm:flex-wrap sm:gap-2.5"
      >
        {STAR_VALUES.map((starValue, index) => {
          const isFilled = starValue <= displayValue;
          const isChecked = value === starValue;
          const isTabbable = value > 0 ? isChecked : starValue === 1;
          const ratingLabel = t(RATING_LABEL_KEYS[starValue]);

          return (
            <button
              key={starValue}
              ref={(node) => {
                buttonRefs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={isChecked}
              aria-label={t('paymentComplete.review.starAria', {
                count: starValue,
                label: ratingLabel,
              })}
              tabIndex={isTabbable ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(starValue)}
              onMouseEnter={() => !disabled && setHoveredValue(starValue)}
              onKeyDown={(event) => handleKeyDown(event, starValue)}
              className={`group flex min-h-[48px] sm:h-[52px] sm:w-[68px] items-center justify-center rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${
                isFilled
                  ? 'border-[var(--color-primary-border)]/50 bg-[var(--color-primary-soft)] shadow-[var(--shadow-xs)]'
                  : hasError
                    ? 'border-[var(--color-error-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/45 hover:bg-[var(--color-hover-bg)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/45 hover:bg-[var(--color-hover-bg)]'
              }`}
            >
              <Star
                aria-hidden="true"
                className={`h-5 w-5 sm:h-[22px] sm:w-[22px] transition-transform duration-150 group-hover:scale-110 ${
                  isFilled
                    ? 'fill-[var(--color-accent)] text-[var(--color-accent-text)]'
                    : 'fill-[var(--color-border)] text-[var(--color-border)] group-hover:fill-[var(--color-accent)]/50 group-hover:text-[var(--color-accent)]/70'
                }`}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-[13px] text-[var(--color-text-secondary)]">
          {displayValue > 0 ? (
            <>
              <span className="font-semibold text-[var(--color-text-primary)] msw-num">
                {displayValue} / 5 &middot; {t(RATING_LABEL_KEYS[displayValue])}
              </span>
              <span className="text-[var(--color-text-muted)]">
                {' '}
                {t('paymentComplete.review.ratingScaleHint')}
              </span>
            </>
          ) : (
            <>
              <span className="font-medium text-[var(--color-text-primary)]">
                {t('paymentComplete.review.selectRatingPrompt')}
              </span>
              <span className="text-[var(--color-text-muted)]">
                {' '}
                &middot; {t('paymentComplete.review.selectRatingHint')}
              </span>
            </>
          )}
        </p>

        {value > 0 && !disabled && (
          <button
            type="button"
            onClick={() => onChange(0)}
            className="rounded text-xs font-medium text-[var(--color-text-muted)] underline underline-offset-2 transition-colors hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {t('paymentComplete.review.clearRating')}
          </button>
        )}
      </div>
    </div>
  );
}

export default StarRatingInput;
