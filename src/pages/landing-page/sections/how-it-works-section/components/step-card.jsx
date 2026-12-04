import { CheckCircle2, Clock, Shield, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StepVisual from './step-visual';

const ICON_MAP = {
  clock: Clock,
  userCheck: UserCheck,
  shield: Shield,
  checkCircle: CheckCircle2,
};

export function StepCard({ step }) {
  const { t } = useTranslation('landing');
  const Icon = ICON_MAP[step.iconName] || Clock;
  const keyPrefix = `howItWorks.steps.${step.id}`;

  return (
    <article className="meshwari-card-lift group flex h-full flex-col overflow-hidden rounded-[20px] border border-[var(--color-divider)] bg-[var(--color-surface)] shadow-[var(--shadow-md)]">
      <StepVisual stepId={step.id} stepBadge={t(`${keyPrefix}.stepBadge`)} />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
          <span
            aria-hidden="true"
            className="font-display text-3xl font-bold leading-none text-[var(--color-border)] select-none"
          >
            {step.number}
          </span>
        </div>

        <h3 className="mt-4 msw-card-title text-lg font-bold leading-[var(--leading-card-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
          {t(`${keyPrefix}.title`)}
        </h3>
        <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[var(--color-text-muted)]">
          {t(`${keyPrefix}.description`)}
        </p>
      </div>
    </article>
  );
}

export default StepCard;
