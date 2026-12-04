import { useTranslation } from 'react-i18next';
import { BadgeCheck, ChevronLeft, ChevronRight, ShieldCheck, Star } from 'lucide-react';
import StatusDot from '../../../../../components/ui/status-dot';
import { formatNumber } from '../../../../../i18n/formatters';

export function AssistantPreviewCard({
  assistant,
  isLoading = false,
  assistantIndex = 0,
  totalAssistants = 0,
  onSelectPrevious,
  onSelectNext,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className="w-full max-w-[360px] animate-pulse rounded-[24px] border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 shadow-[0_14px_38px_rgba(0,60,57,0.06)] sm:p-6"
      >
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-full bg-[var(--color-background-secondary)]" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 rounded bg-[var(--color-background-secondary)]" />
            <div className="h-3 w-24 rounded bg-[var(--color-background-secondary)]" />
          </div>
        </div>
        <div className="mt-4 h-16 rounded-2xl bg-[var(--color-background-secondary)]" />
      </div>
    );
  }

  if (!assistant) {
    return (
      <article className="w-full max-w-[360px] rounded-[24px] border border-dashed border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 text-center sm:p-6">
        <p className="text-sm font-medium text-[var(--color-text-secondary)]">
          {t('customerDashboard.planner.assistantCard.noAssistants', {
            defaultValue: 'No verified assistants are currently online.',
          })}
        </p>
      </article>
    );
  }

  const name = assistant.name || t('common:roles.assistant', { defaultValue: 'Assistant' });
  const badgeLabel =
    assistant.availabilityLabel ||
    (assistant.isAvailable === false
      ? t('common:status.unavailable', { defaultValue: 'Unavailable' })
      : t('common:status.available', { defaultValue: 'Available' }));
  const specialty = assistant.specialty || assistant.area || '';
  const statusNote = assistant.area
    ? `${t('customerDashboard.planner.assistantCard.verifiedAvailable', {
        defaultValue: 'Verified · Ready in',
      })} ${assistant.area}`
    : t('customerDashboard.planner.assistantCard.verifiedReady', {
        defaultValue: 'Verified & available today',
      });

  return (
    <article
      id="verified-assistant"
      aria-label={t('customerDashboard.planner.assistantCard.articleAria', { name })}
      className="meshwari-card-lift w-full max-w-[360px] rounded-[24px] border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 shadow-[0_14px_38px_rgba(0,60,57,0.06)] sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="relative shrink-0">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-background-secondary)] font-display text-sm font-bold text-[var(--color-primary-text)]"
            >
              {assistant.initials}
            </span>
            <span
              aria-label={t('customerDashboard.planner.assistantCard.idVerifiedAria')}
              className="absolute -bottom-0.5 -end-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-white ring-2 ring-[var(--color-surface)]"
            >
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-bold text-[var(--color-text-primary)]">
              {name}
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--color-text-muted)]">
              <span>{badgeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-[var(--color-text-primary)]">
                <span className="tabular-nums">{assistant.rating ?? '—'}</span>
                <Star
                  className="h-3 w-3 fill-[var(--color-text-primary)] text-[var(--color-text-primary)]"
                  aria-hidden="true"
                />
              </span>
            </p>
          </div>
        </div>

        {totalAssistants > 1 && (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onSelectPrevious}
              aria-label={t('customerDashboard.planner.assistantCard.prevAssistantAria')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--meshwari-border-subtle)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onSelectNext}
              aria-label={t('customerDashboard.planner.assistantCard.nextAssistantAria')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--meshwari-border-subtle)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-divider)] bg-[var(--meshwari-surface-subtle)] px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-success-bg)] text-[var(--color-primary-text)]"
          >
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold leading-snug text-[var(--color-text-primary)]">
              {statusNote}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[var(--color-text-muted)]">
              {t('customerDashboard.planner.assistantCard.specialtyTasks', {
                specialty: specialty || t('common:roles.assistant', { defaultValue: 'Assistant' }),
                count: formatNumber(assistant.completedTasks ?? 0, { language }),
              })}
            </p>
          </div>
        </div>
        <StatusDot size="md" delay={1} />
      </div>

      {totalAssistants > 1 && (
        <p className="mt-3 flex items-center justify-end text-[11px] text-[var(--color-text-muted)]">
          <span className="font-medium text-[var(--color-primary-text)]">
            {t('customerDashboard.planner.assistantCard.readyRatio', {
              current: formatNumber(assistantIndex + 1, { language }),
              total: formatNumber(totalAssistants, { language }),
            })}
          </span>
        </p>
      )}
    </article>
  );
}

export default AssistantPreviewCard;
