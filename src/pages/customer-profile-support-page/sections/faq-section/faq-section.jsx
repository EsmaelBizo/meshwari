import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../../../components/shared/reveal';
import { FAQ_ITEMS } from '../../data/profile-support-data';

/**
 * Frequently Asked Questions accordion card with accessible disclosure controls
 * and a quick link to jump to the Contact Support form.
 */
export function FaqSection({ onAskSupport }) {
  const { t } = useTranslation(['profile', 'common']);
  const [openId, setOpenId] = useState(null);

  const handleToggle = (id) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <Reveal delay={1} as="section" aria-labelledby="faq-heading">
      <div className="rounded-2xl border border-[var(--color-border)]/90 bg-[var(--color-surface)] p-5 sm:p-6 lg:p-7 shadow-[var(--shadow-xs)]">
        <div>
          <h2
            id="faq-heading"
            className="font-display text-base sm:text-[17px] font-bold tracking-[-0.01em] text-[var(--color-text-primary)]"
          >
            {t('customer.faq.title')}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            {t('customer.faq.subtitle')}
          </p>
        </div>

        <div className="mt-5 divide-y divide-[var(--color-divider)] border-t border-[var(--color-divider)]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const triggerId = `faq-trigger-${item.id}`;

            return (
              <div key={item.id}>
                <h3 className="m-0">
                  <button
                    id={triggerId}
                    type="button"
                    onClick={() => handleToggle(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="group flex min-h-[52px] w-full items-center justify-between gap-4 py-3.5 text-start text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-inset rounded-lg cursor-pointer"
                  >
                    <span className="leading-snug">{t(item.questionKey)}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-[var(--color-text-secondary)] transition-transform duration-200 group-hover:text-[var(--color-primary-text)] ${
                        isOpen ? 'rotate-180 text-[var(--color-primary-text)]' : ''
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  hidden={!isOpen}
                  className="pb-4 pe-6 text-sm leading-relaxed text-[var(--color-text-secondary)]"
                >
                  <p>{t(item.answerKey)}</p>
                </div>
              </div>
            );
          })}
        </div>

        {onAskSupport && (
          <div className="mt-3 border-t border-[var(--color-divider)] pt-4 text-xs text-[var(--color-text-muted)]">
            <span>{t('customer.faq.notFoundPrompt')} </span>
            <button
              type="button"
              onClick={onAskSupport}
              className="font-semibold text-[var(--color-primary-text)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded cursor-pointer"
            >
              {t('customer.faq.askSupportButton')}
            </button>
          </div>
        )}
      </div>
    </Reveal>
  );
}

export default FaqSection;
