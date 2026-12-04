import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../components/shared/brand-logo';
import { LANDING_ANCHORS, ROUTES } from '../../../constants/route-name';

export function Footer() {
  const { t } = useTranslation('common');
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-divider)] bg-[var(--color-surface)]">
      <div className="msw-container flex flex-col items-center justify-between gap-3 py-6 text-center sm:flex-row sm:text-start">
        <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-4">
          <BrandLogo to={ROUTES.LANDING} size="sm" />
          <p className="text-xs text-[var(--color-text-muted)]">
            {t('brand.copyright', { year: currentYear, tagline: t('brand.taglinePublic') })}
          </p>
        </div>

        <nav aria-label={t('nav.footerLabel')} className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-[var(--color-text-secondary)]">
          <a href={LANDING_ANCHORS.SERVICES} className="transition-colors hover:text-[var(--color-primary-text)]">
            {t('nav.services')}
          </a>
          <a href={LANDING_ANCHORS.HOW_IT_WORKS} className="transition-colors hover:text-[var(--color-primary-text)]">
            {t('nav.howItWorks')}
          </a>
          <a href={LANDING_ANCHORS.TRUST} className="transition-colors hover:text-[var(--color-primary-text)]">
            {t('nav.trustSafety')}
          </a>
          <Link to={ROUTES.ASSISTANT_REGISTRATION} className="transition-colors hover:text-[var(--color-primary-text)]">
            {t('nav.becomeAssistant')}
          </Link>
          <Link to={ROUTES.LOGIN} className="transition-colors hover:text-[var(--color-primary-text)]">
            {t('nav.logIn')}
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
