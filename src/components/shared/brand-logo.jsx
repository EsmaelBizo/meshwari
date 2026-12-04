import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LANDING_ANCHORS } from '../../constants/route-name';
import { useTheme } from '../../context/theme-context';
import logoMarkLight from '../../assets/logos/logo-mark-light.svg';
import logoMarkDark from '../../assets/logos/logo-mark-dark.svg';

/**
 * Official Meshwari brand mark from logo.zip (Asset 5 for light surfaces, Asset 3 (2) for dark surfaces)
 * paired with localized wordmark. Adapts automatically to Light/Dark themes, tone, and responsive viewports.
 */
export function BrandLogo({
  to,
  href = LANDING_ANCHORS.HOME,
  size = 'md',
  tone = 'dark',
  compactOnMobile = false,
  className = '',
}) {
  const { t } = useTranslation('common');
  const { isDark } = useTheme();

  const useLightInk = tone === 'light' || isDark;
  const markSrc = useLightInk ? logoMarkDark : logoMarkLight;

  const markSize =
    size === 'sm'
      ? 'h-5 w-auto sm:h-6'
      : 'h-6 w-auto sm:h-7';
  const textSize =
    size === 'sm'
      ? 'text-[17px] sm:text-[19px]'
      : 'text-[19px] sm:text-[21px]';
  const textColor =
    tone === 'light'
      ? 'text-white'
      : 'text-[var(--color-text-primary)]';

  const classes = `inline-flex shrink-0 items-center gap-1.5 sm:gap-2 font-display ${textSize} font-extrabold tracking-[-0.04em] ${textColor} transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)] rounded-lg ${className}`;

  const content = (
    <>
      <img
        src={markSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`${markSize} shrink-0 select-none object-contain`}
      />
      <span className={compactOnMobile ? 'hidden sm:inline' : ''}>
        {t('brand.name')}
      </span>
    </>
  );

  const routerTarget =
    to || (typeof href === 'string' && href.startsWith('/') ? href : null);

  if (routerTarget) {
    return (
      <Link to={routerTarget} aria-label={t('brand.homeAriaLabel')} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <a href={href} aria-label={t('brand.homeAriaLabel')} className={classes}>
      {content}
    </a>
  );
}

export default BrandLogo;
