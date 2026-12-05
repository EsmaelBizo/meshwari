import { Info, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/ui/button';
import StatusDot from '../../../../components/ui/status-dot';
import { formatCurrency, formatNumber } from '../../../../i18n/formatters';
import {
  countShoppingItems,
  formatDisplayDate,
} from '../../data/create-request-data';

export function RequestSummarySidebar({
  assistant,
  selectedCategory,
  estimatedServiceFee = null,
  isShoppingCategory = false,
  values,
  onOpenAssistantPicker,
  onOpenReviews,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const itemCount = isShoppingCategory ? countShoppingItems(values.itemsList) : 0;
  const parsedBudget = Number(values.estimatedBudget);
  const formattedBudget =
    values.estimatedBudget !== '' && !Number.isNaN(parsedBudget) && parsedBudget > 0
      ? formatCurrency(parsedBudget, {
          language: i18n.language,
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })
      : '—';

  const formattedServiceFee =
    estimatedServiceFee != null && Number.isFinite(Number(estimatedServiceFee))
      ? formatCurrency(estimatedServiceFee, {
          language: i18n.language,
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })
      : null;

  const serviceName =
    selectedCategory?.name ||
    assistant?.specialty ||
    t('createRequest.sidebar.notSelected');
  const specialty = assistant?.specialty || assistant?.area || '';
  const hasRating =
    assistant?.rating !== null && Number.isFinite(Number(assistant?.rating));
  const formattedRating = hasRating
    ? formatNumber(assistant.rating, {
        language: i18n.language,
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    : null;
  const formattedReviewCount = formatNumber(assistant?.reviewCount ?? 0, {
    language: i18n.language,
  });
  const formattedItemCount = formatNumber(itemCount, { language: i18n.language });

  const startTimeLabel = values.preferredStartTime
    ? t(`createRequest.schedule.timeSlots.${values.preferredStartTime}`, {
        defaultValue: values.preferredStartTime,
      })
    : t('createRequest.sidebar.notSelected');
  const durationLabel = t(
    `createRequest.schedule.durations.${values.estimatedDuration}`,
    { defaultValue: values.estimatedDuration }
  );

  const summaryRows = [
    { id: 'service', label: t('createRequest.sidebar.service'), value: serviceName },
    {
      id: 'date',
      label: t('createRequest.sidebar.preferredDate'),
      value: formatDisplayDate(
        values.preferredDate,
        i18n.language,
        t('createRequest.sidebar.notSelected')
      ),
    },
    { id: 'startTime', label: t('createRequest.sidebar.startTime'), value: startTimeLabel },
    { id: 'duration', label: t('createRequest.sidebar.duration'), value: durationLabel },
    ...(itemCount > 0
      ? [
          {
            id: 'items',
            label: t('createRequest.sidebar.itemsListed'),
            value:
              itemCount === 1
                ? t('createRequest.shopping.itemsCountSingular', {
                    count: formattedItemCount,
                  })
                : t('createRequest.shopping.itemsCount', {
                    count: formattedItemCount,
                  }),
          },
        ]
      : []),
    ...(formattedServiceFee
      ? [
          {
            id: 'serviceFee',
            label: t('createRequest.sidebar.estimatedServiceFee', {
              defaultValue: 'Estimated service fee',
            }),
            value: formattedServiceFee,
          },
        ]
      : []),
    {
      id: 'budget',
      label: t('createRequest.sidebar.taskBudget'),
      value: formattedBudget,
      emphasize: true,
    },
  ];

  return (
    <aside
      aria-label={t('createRequest.sidebar.ariaLabel')}
      className="space-y-4 lg:sticky lg:top-28"
    >
      {/* Selected Assistant & Request Summary Card */}
      <div className="rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-xs)]">
        <h2 className="font-display text-base font-bold text-[var(--color-text-primary)]">
          {t('createRequest.sidebar.selectedAssistantTitle')}
        </h2>
        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
          {t('createRequest.sidebar.selectedAssistantSubtitle')}
        </p>

        {/* Assistant profile box */}
        {assistant ? (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-[var(--color-divider)] bg-[var(--meshwari-surface-subtle)] p-3.5">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] font-display text-sm font-bold text-[var(--color-primary-text)]">
              {assistant.initials}
              {assistant.isOnline && (
                <span className="absolute -bottom-0.5 -end-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--color-surface)]">
                  <StatusDot size="sm" />
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-bold text-[var(--color-text-primary)]">
                {assistant.fullName || assistant.name}
              </p>
              {specialty && (
                <p className="truncate text-xs text-[var(--color-text-muted)]">
                  {specialty}
                </p>
              )}
              <div className="mt-1 flex items-center gap-1.5 text-xs">
                {hasRating ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#D97706]">
                    <Star
                      className="h-3.5 w-3.5 fill-[#F5B400] text-[#F5B400]"
                      aria-hidden="true"
                    />
                    {formattedRating}
                  </span>
                ) : (
                  <span className="font-semibold text-[var(--color-primary-text)]">
                    {t('findAssistants.card.newBadge', { defaultValue: 'New' })}
                  </span>
                )}
                <span className="text-[var(--color-border)]" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onOpenReviews}
                  className="font-medium text-[var(--color-text-secondary)] underline decoration-[var(--color-border)] underline-offset-2 transition-colors hover:text-[var(--color-primary-text)] hover:decoration-[var(--color-primary-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded cursor-pointer"
                >
                  {t('createRequest.sidebar.reviewsCount', {
                    count: formattedReviewCount,
                  })}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--meshwari-surface-subtle)] p-4 text-center text-xs text-[var(--color-text-muted)]">
            {t('createRequest.pickerModal.empty', {
              defaultValue: 'No available assistants found right now.',
            })}
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenAssistantPicker}
          className="mt-3.5 w-full border-[var(--meshwari-border-subtle)] text-[var(--color-text-primary)] hover:text-[var(--color-primary-text)]"
        >
          {t('createRequest.sidebar.changeAssistant')}
        </Button>

        {/* Request Summary */}
        <div className="mt-5 border-t border-[var(--color-divider)] pt-5">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {t('createRequest.sidebar.requestSummary')}
          </h3>

          <dl className="mt-3.5 space-y-2.5 text-sm">
            {summaryRows.map((row) => (
              <div
                key={row.id}
                className="flex items-baseline justify-between gap-4"
              >
                <dt className="text-[var(--color-text-muted)]">{row.label}</dt>
                <dd
                  className={`text-end font-semibold ${
                    row.emphasize ? 'text-[var(--color-primary-text)]' : 'text-[var(--color-text-primary)]'
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 border-t border-[var(--color-divider)] pt-3.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
            {t('createRequest.sidebar.noBookingYet')}
          </p>
        </div>
      </div>

      {/* Important Notice Callout */}
      <div
        role="note"
        aria-label={t('createRequest.sidebar.importantNoticeAria')}
        className="rounded-2xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-4 sm:p-5 text-[var(--color-warning)]"
      >
        <div className="flex items-start gap-2.5">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-xs font-bold text-[var(--color-warning)]">
              {t('createRequest.sidebar.importantNoticeTitle')}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-warning)]">
              {t('createRequest.sidebar.importantNoticeBody')}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default RequestSummarySidebar;
