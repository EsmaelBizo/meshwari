import { memo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from '../../../hooks/use-reduced-motion';
import { MASCOT_FRAMES, preloadMascotFrames } from './mascot-frames';

const SIZE_CONFIG = {
  small: {
    track: 'h-12 max-w-[220px] rounded-xl',
    runner: 'h-[36px] w-[54px]',
    message: 'text-xs',
  },
  medium: {
    track: 'h-16 max-w-[300px] rounded-2xl',
    runner: 'h-[50px] w-[75px]',
    message: 'text-sm',
  },
  large: {
    track: 'h-20 max-w-[380px] rounded-2xl',
    runner: 'h-[64px] w-[96px]',
    message: 'text-sm sm:text-base',
  },
};

export const MascotLoader = memo(function MascotLoader({
  isLoading = true,
  size = 'medium',
  message,
  className = '',
}) {
  const { t } = useTranslation('common');
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (isLoading) {
      preloadMascotFrames();
    }
  }, [isLoading]);

  if (!isLoading) {
    return null;
  }

  const sizeStyles = SIZE_CONFIG[size] || SIZE_CONFIG.medium;
  const accessibleLabel =
    typeof message === 'string' && message.trim().length > 0
      ? message
      : t('actions.loading');

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={accessibleLabel}
      className={`flex w-full flex-col items-center justify-center ${className}`.trim()}
    >
      <div
        dir="ltr"
        className={`msw-mascot-track relative w-full overflow-hidden border border-[#006D67]/25 dark:border-[#006D67]/40 ${sizeStyles.track}`}
      >
        {/* Left & Right door-frame lines */}
        <span className="msw-mascot-door msw-mascot-door--left" aria-hidden="true" />
        <span className="msw-mascot-door msw-mascot-door--right" aria-hidden="true" />

        {/* Clipped stage inside the doors */}
        <div className="msw-mascot-stage">
          <div
            className={`msw-mascot-runner ${
              prefersReducedMotion ? 'msw-mascot-runner--static' : ''
            } ${sizeStyles.runner}`}
            aria-hidden="true"
          >
            {prefersReducedMotion ? (
              <img
                src={MASCOT_FRAMES[0]}
                alt=""
                draggable={false}
                decoding="async"
                className="msw-mascot-frame msw-mascot-frame--static"
              />
            ) : (
              MASCOT_FRAMES.map((src, index) => (
                <img
                  key={index}
                  src={src}
                  alt=""
                  draggable={false}
                  decoding="async"
                  className="msw-mascot-frame"
                  style={{ '--msw-frame-index': index }}
                />
              ))
            )}
          </div>

          {/* Thin progress line walking underneath the character */}
          <div className="msw-mascot-ground" aria-hidden="true">
            {!prefersReducedMotion && <div className="msw-mascot-wipe" />}
          </div>
        </div>
      </div>

      {typeof message === 'string' && message.trim().length > 0 && (
        <p
          className={`mt-2.5 text-center font-medium text-[var(--color-text-secondary)] ${sizeStyles.message}`}
        >
          {message}
        </p>
      )}
    </div>
  );
});

export default MascotLoader;
