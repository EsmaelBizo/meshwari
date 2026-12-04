import {
  ChevronRight,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SectionCard from '../../components/section-card';

export function SecuritySection({
  activeSessionCount,
  onOpenChangePassword,
  onOpenActiveSessions,
  onOpenSignOut,
}) {
  const { t } = useTranslation(['profile', 'common']);

  return (
    <SectionCard
      headingId="security-heading"
      title={t('assistant.security.title')}
      description={t('assistant.security.description')}
      icon={<ShieldCheck className="h-5 w-5" />}
      iconBgClass="bg-[var(--color-background-secondary)] text-[var(--color-text-primary)]"
    >
      <div className="divide-y divide-[var(--color-divider)]">
        <button
          type="button"
          onClick={onOpenChangePassword}
          className="group -mx-2 flex min-h-[56px] w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-3 text-start transition-colors hover:bg-[var(--color-background-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
            >
              <KeyRound className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary-text)]">
                {t('assistant.security.changePassword.title')}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                {t('assistant.security.changePassword.description')}
              </p>
            </div>
          </div>
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 msw-rtl-flip text-[var(--color-text-subtle)] transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-[var(--color-primary-text)]"
          />
        </button>

        <button
          type="button"
          onClick={onOpenActiveSessions}
          className="group -mx-2 flex min-h-[56px] w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-3 text-start transition-colors hover:bg-[var(--color-background-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
            >
              <MonitorSmartphone className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary-text)]">
                  {t('assistant.security.activeSessions.title')}
                </p>
                <span className="rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
                  {activeSessionCount}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                {t('assistant.security.activeSessions.description')}
              </p>
            </div>
          </div>
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 msw-rtl-flip text-[var(--color-text-subtle)] transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-[var(--color-primary-text)]"
          />
        </button>

        <button
          type="button"
          onClick={onOpenSignOut}
          className="group -mx-2 flex min-h-[56px] w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-3 text-start transition-colors hover:bg-[var(--meshwari-error-bg)]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-error)]/30"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--meshwari-error-bg)]/70 text-[var(--meshwari-error)]"
            >
              <LogOut className="h-4 w-4 msw-rtl-flip" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--meshwari-error)]">
                {t('common:nav.signOut')}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                {t('assistant.security.signOut.description')}
              </p>
            </div>
          </div>
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 msw-rtl-flip text-[var(--meshwari-error)]/70 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-[var(--meshwari-error)]"
          />
        </button>
      </div>
    </SectionCard>
  );
}

export default SecuritySection;
