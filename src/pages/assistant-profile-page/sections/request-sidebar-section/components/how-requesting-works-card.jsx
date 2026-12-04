import { ArrowRight, HelpCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Secondary informational card beneath the request card explaining the
 * non-binding request flow and linking to support.
 */
export function HowRequestingWorksCard({ content, onContactSupport }) {
  const { t } = useTranslation(['services', 'common']);

  return (
    <div className="rounded-2xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <HelpCircle
          className="h-4 w-4 shrink-0 text-[var(--color-info)]"
          aria-hidden="true"
        />
        <h3 className="font-display text-sm font-bold text-[var(--color-text-primary)]">
          {t('assistantProfile.sidebar.howRequestingWorksTitle', {
            defaultValue: content?.title,
          })}
        </h3>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-[13px]">
        {t('assistantProfile.sidebar.howRequestingWorksDescription', {
          defaultValue: content?.description,
        })}
      </p>

      <button
        type="button"
        onClick={onContactSupport}
        className="group mt-3.5 inline-flex items-center gap-1.5 rounded text-xs font-semibold text-[var(--color-info)] transition-colors hover:text-[var(--color-info)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-info)] focus-visible:ring-offset-2 cursor-pointer"
      >
        <span>
          {t('assistantProfile.sidebar.supportCta', {
            defaultValue: content?.supportCta,
          })}
        </span>
        <ArrowRight
          className="msw-rtl-flip h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

export default HowRequestingWorksCard;
