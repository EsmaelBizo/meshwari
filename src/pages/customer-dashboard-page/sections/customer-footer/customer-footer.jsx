import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../../components/shared/brand-logo';

const SOCIAL_LINKS = [
  { key: 'facebook', shortText: 'f', href: '#customer-footer' },
  { key: 'instagram', shortText: 'ig', href: '#customer-footer' },
  { key: 'linkedin', shortText: 'in', href: '#customer-footer' },
];

const FOOTER_COLUMN_KEYS = [
  {
    key: 'explore',
    links: [
      { key: 'services', href: '#errand-planner' },
      { key: 'howItWorks', href: '#errand-planner' },
      { key: 'trustSafety', href: '#verified-assistant' },
      { key: 'becomeAssistant', href: '#customer-footer' },
    ],
  },
  {
    key: 'services',
    links: [
      { key: 'shoppingAssistance', href: '#customer-home' },
      { key: 'pickupDropoff', href: '#customer-home' },
      { key: 'requestAssistant', href: '#errand-planner' },
    ],
  },
  {
    key: 'join',
    links: [
      { key: 'customerLogin', href: '#customer-home' },
      { key: 'createCustomerAccount', href: '#customer-home' },
      { key: 'becomeAssistant', href: '#customer-footer' },
      { key: 'assistantLogin', href: '#customer-footer' },
    ],
  },
  {
    key: 'support',
    links: [
      { key: 'helpCenter', href: '#customer-footer' },
      { key: 'faq', href: '#customer-footer' },
      { key: 'contactUs', href: '#customer-footer' },
      { key: 'termsOfUse', href: '#customer-footer' },
      { key: 'privacyPolicy', href: '#customer-footer' },
    ],
  },
];

const LEGAL_LINK_KEYS = [
  { key: 'accessibility', href: '#customer-footer' },
  { key: 'safetyGuidelines', href: '#customer-footer' },
  { key: 'privacy', href: '#customer-footer' },
  { key: 'terms', href: '#customer-footer' },
];

export function CustomerFooter() {
  const { t } = useTranslation(['dashboard', 'common']);
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="customer-footer"
      className="relative overflow-hidden rounded-t-[28px] bg-[var(--color-brand-surface)] text-white sm:rounded-t-[36px]"
    >
      {/* Subtle decorative arc matching the Figma reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-24 h-[420px] w-[420px] rounded-full border border-white/10"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 pb-8 pt-12 sm:px-8 sm:pt-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Summary Column */}
          <div className="lg:col-span-4">
            <BrandLogo
              href="#customer-home"
              className="text-white! focus-visible:ring-[var(--color-surface)] focus-visible:ring-offset-[var(--color-brand-surface)]"
            />

            <p className="mt-4 max-w-[280px] text-sm leading-relaxed text-[#C7DCD8]">
              {t('customerDashboard.footer.description')}
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.shortText}
                  href={item.href}
                  aria-label={t(`customerDashboard.footer.social.${item.key}`)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-white transition-colors hover:border-[var(--color-accent)] hover:bg-white/12 hover:text-[var(--color-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-brand-surface)]"
                >
                  <span dir="ltr">{item.shortText}</span>
                </a>
              ))}
            </div>
          </div>

          {/* 4 Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-2 lg:col-span-8">
            {FOOTER_COLUMN_KEYS.map((column) => (
              <div key={column.key}>
                <h2 className="font-display text-sm font-bold tracking-[0.01em] text-white">
                  {t(`customerDashboard.footer.columns.${column.key}.title`)}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.key}>
                      <a
                        href={link.href}
                        className="inline-block text-[13px] text-[#C7DCD8] transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
                      >
                        {t(`customerDashboard.footer.columns.${column.key}.${link.key}`)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright & Legal Row */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#B7D0CB] sm:flex-row">
          <p>{t('customerDashboard.footer.copyright', { year: currentYear })}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {LEGAL_LINK_KEYS.map((item) => (
              <a
                key={item.key}
                href={item.href}
                className="transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
              >
                {t(`customerDashboard.footer.legal.${item.key}`)}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default CustomerFooter;
