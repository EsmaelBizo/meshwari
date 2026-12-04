import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ProfileHeaderSection({ onRequestSignOut }) {
  const { t } = useTranslation(['profile', 'common']);

  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)] sm:text-[32px]">
          {t('assistant.header.title')}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-[15px]">
          {t('assistant.header.subtitle')}
        </p>
      </div>

      <button
        type="button"
        onClick={onRequestSignOut}
        className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--color-error)] bg-[var(--meshwari-error-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--meshwari-error)] transition-colors duration-200 hover:bg-[var(--color-error-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-error)]/30 focus-visible:ring-offset-2 sm:w-auto"
      >
        <LogOut className="h-4 w-4 shrink-0 msw-rtl-flip" aria-hidden="true" />
        <span>{t('common:nav.signOut')}</span>
      </button>
    </header>
  );
}

export default ProfileHeaderSection;
