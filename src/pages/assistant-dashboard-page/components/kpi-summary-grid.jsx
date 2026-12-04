import { useTranslation } from 'react-i18next';
import { BadgeCheck, Banknote, Tag, Zap } from 'lucide-react';
import { Reveal } from '../../../components/shared/reveal';
import { formatCurrency, formatNumber } from '../../../i18n/formatters';

/**
 * Four-card KPI summary strip matching the Meshwari teal & lime visual rhythm,
 * with improved contrast and responsive 1 -> 2 -> 4 column grid scaling.
 */
export function KpiSummaryGrid({ metrics }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  const formattedEarnings = formatCurrency(metrics.totalEarnings, { language });
  const formattedPending = formatCurrency(metrics.pendingPayout, { language });

  const cards = [
    {
      id: 'new-offers',
      label: t('assistantDashboard.kpi.newOffers.label'),
      value: formatNumber(metrics.newOffersCount, { language }),
      subtext: t('assistantDashboard.kpi.newOffers.subtext'),
      tone: 'teal',
      Icon: Tag,
      ltrValue: false,
    },
    {
      id: 'active-tasks',
      label: t('assistantDashboard.kpi.activeTasks.label'),
      value: formatNumber(metrics.activeTasksCount, { language }),
      subtext: t('assistantDashboard.kpi.activeTasks.subtext'),
      tone: 'lime',
      Icon: Zap,
      ltrValue: false,
    },
    {
      id: 'total-earnings',
      label: t('assistantDashboard.kpi.totalEarnings.label'),
      value: formattedEarnings,
      subtext: t('assistantDashboard.kpi.totalEarnings.subtext', {
        amount: formattedPending,
      }),
      tone: 'teal',
      Icon: Banknote,
      ltrValue: true,
    },
    {
      id: 'completed',
      label: t('assistantDashboard.kpi.completed.label'),
      value: formatNumber(metrics.completedCount, { language }),
      subtext: t('assistantDashboard.kpi.completed.subtext'),
      tone: 'lime',
      Icon: BadgeCheck,
      ltrValue: false,
    },
  ];

  return (
    <section
      aria-label={t('assistantDashboard.kpi.ariaLabel')}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6"
    >
      {cards.map((card, index) => {
        const isTeal = card.tone === 'teal';
        const Icon = card.Icon;

        return (
          <Reveal key={card.id} delay={index}>
            <article
              className={`meshwari-card-lift flex h-full min-h-[164px] flex-col justify-between rounded-2xl p-5 sm:p-6 shadow-[var(--shadow-md)] ${
                isTeal
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-accent-hover)] text-[var(--color-text-primary)]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`text-[15px] font-medium ${
                    isTeal ? 'text-white/95' : 'text-[var(--color-text-primary)]'
                  }`}
                >
                  {card.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    isTeal
                      ? 'bg-white/15 text-white'
                      : 'bg-[var(--color-surface-glass)] text-[var(--color-text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>

              <div className="my-3">
                <p
                  dir={card.ltrValue ? 'ltr' : undefined}
                  className={`font-display text-3xl font-bold tracking-tight tabular-nums sm:text-[32px] text-start ${
                    card.ltrValue ? 'msw-ltr-isolate inline-block' : ''
                  } ${isTeal ? 'text-white' : 'text-[var(--color-text-primary)]'}`}
                >
                  {card.value}
                </p>
              </div>

              <p
                className={`text-sm ${
                  isTeal ? 'text-white/85' : 'text-[var(--color-text-primary)]/85'
                }`}
              >
                {card.subtext}
              </p>
            </article>
          </Reveal>
        );
      })}
    </section>
  );
}
