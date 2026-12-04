import { ArrowRight, Clock, Info, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import StatusDot from '../../../../../components/ui/status-dot';
import { formatCurrency } from '../../../../../i18n/formatters';

/**
 * Primary action card in the sidebar:
 * starting hourly rate, key logistical details, primary "Request this assistant" CTA,
 * and secondary "Read customer reviews" anchor button.
 */
export function RequestAssistantCard({
  assistant,
  selectedServiceTitle = null,
  onRequestClick,
  onReadReviewsClick,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);

  const rateAmount = assistant.startingRate?.amount;
  const formattedRate = Number.isFinite(rateAmount)
    ? formatCurrency(rateAmount, {
        language: i18n.language,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })
    : '—';
  const rateUnit = assistant.liveProfile
    ? t(`common:units.${assistant.startingRate?.unit || 'hour'}`, {
        defaultValue: assistant.startingRate?.unit || '',
      })
    : t('assistantProfile.mockData.rateUnit', {
        defaultValue: assistant.startingRate?.unit,
      });
  const rateDisclaimer = assistant.liveProfile
    ? assistant.startingRate?.disclaimer || ''
    : t('assistantProfile.mockData.rateDisclaimer', {
        defaultValue: assistant.startingRate?.disclaimer,
      });
  const requestFootnote = assistant.liveProfile
    ? assistant.requestFootnote || ''
    : t('assistantProfile.mockData.requestFootnote', {
        defaultValue: assistant.requestFootnote,
      });

  const infoRows = [
    {
      id: 'availability',
      icon: Clock,
      label: t('assistantProfile.sidebar.availability'),
      value: assistant.liveProfile
        ? assistant.availabilityKey
          ? t(`findAssistants.availabilityLabels.${assistant.availabilityKey}`, {
              defaultValue: assistant.availability?.value || '—',
            })
          : assistant.availability?.value || '—'
        : t('assistantProfile.mockData.availabilityValue', {
            defaultValue: assistant.availability?.value,
          }),
    },
    {
      id: 'work-area',
      icon: MapPin,
      label: t('assistantProfile.sidebar.workArea'),
      value: assistant.liveProfile
        ? assistant.workArea?.value || '—'
        : t('assistantProfile.mockData.workAreaValue', {
            defaultValue: assistant.workArea?.value,
          }),
    },
    {
      id: 'good-to-know',
      icon: Info,
      label: t('assistantProfile.sidebar.goodToKnow'),
      value: assistant.liveProfile
        ? assistant.goodToKnow?.value || '—'
        : t('assistantProfile.mockData.goodToKnowValue', {
            defaultValue: assistant.goodToKnow?.value,
          }),
    },
  ];

  return (
    <div className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6">
      {/* Eyebrow with shared StatusDot */}
      <div className="inline-flex items-center gap-2">
        <StatusDot size="sm" />
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary-text)]">
          {t('assistantProfile.sidebar.eyebrow')}
        </span>
      </div>

      <h2 className="mt-2.5 font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-xl">
        {t('assistantProfile.sidebar.interestedHeading', {
          firstName: assistant.firstName,
        })}
      </h2>

      {/* Starting rate */}
      <div className="mt-4">
        <p className="text-xs font-medium text-[var(--color-text-muted)]">
          {t('assistantProfile.sidebar.startingFeeLabel')}
        </p>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--color-text-primary)] sm:text-[34px]">
            {formattedRate}
          </span>
          <span className="text-sm font-medium text-[var(--color-text-muted)]">
            {t('assistantProfile.sidebar.perUnit', { unit: rateUnit })}
          </span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
          {rateDisclaimer}
        </p>
      </div>

      {/* Selected service chip (if customer clicked a service card) */}
      {selectedServiceTitle && (
        <div className="mt-4 rounded-xl border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] px-3.5 py-2.5 text-xs text-[var(--color-primary-text)]">
          <span className="font-semibold">
            {t('assistantProfile.sidebar.selectedService')}
          </span>{' '}
          {selectedServiceTitle}
        </div>
      )}

      {/* Logistics list */}
      <ul className="mt-5 space-y-3.5 border-t border-[var(--color-divider)] pt-5">
        {infoRows.map((row) => {
          const Icon = row.icon;
          return (
            <li key={row.id} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {row.label}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {row.value}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Action buttons reusing shared Button */}
      <div className="mt-6 flex flex-col gap-2.5">
        <Button
          variant="primary"
          size="md"
          onClick={onRequestClick}
          className="w-full"
        >
          <span>{t('assistantProfile.sidebar.requestCta')}</span>
          <ArrowRight
            className="msw-rtl-flip h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={onReadReviewsClick}
          className="w-full"
        >
          {t('assistantProfile.sidebar.readReviewsCta')}
        </Button>
      </div>

      <p className="mt-3.5 text-center text-[11px] leading-relaxed text-[var(--color-text-muted)]">
        {requestFootnote}
      </p>
    </div>
  );
}

export default RequestAssistantCard;
