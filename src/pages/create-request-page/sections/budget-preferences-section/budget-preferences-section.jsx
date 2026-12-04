import { AlertCircle, ArrowLeft, ArrowRight, Check, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/ui/button';
import { formatNumber } from '../../../../i18n/formatters';

const MAX_INSTRUCTIONS_LENGTH = 400;

export function BudgetPreferencesSection({
  values,
  errors,
  isComplete,
  onChange,
  onBlur,
  onBackToProfile,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const instructionsLength = values.additionalInstructions.length;

  return (
    <section
      aria-labelledby="section-budget-preferences-title"
      className="rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-xs)]"
    >
      {/* Section Header */}
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 inline-flex h-6 min-w-[34px] shrink-0 items-center justify-center rounded-md px-2 text-xs font-bold tracking-wide transition-colors ${
            isComplete
              ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
              : 'bg-[var(--meshwari-surface)] text-[var(--color-text-secondary)]'
          }`}
          aria-hidden="true"
        >
          {isComplete ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : '03'}
        </span>
        <div>
          <h2
            id="section-budget-preferences-title"
            className="font-display text-lg font-bold tracking-[-0.01em] text-[var(--color-text-primary)]"
          >
            {t('createRequest.budget.title')}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            {t('createRequest.budget.subtitle')}
          </p>
        </div>
      </div>

      {/* Estimated task budget */}
      <div className="mt-5">
        <label
          htmlFor="create-request-estimatedBudget"
          className="block text-sm font-semibold text-[var(--color-text-primary)]"
        >
          {t('createRequest.budget.estimatedBudgetLabel')}{' '}
          <span className="text-[var(--meshwari-error)]" aria-hidden="true">
            *
          </span>
        </label>
        <div className="relative mt-2">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[var(--color-text-muted)]"
          >
            $
          </span>
          <input
            id="create-request-estimatedBudget"
            name="estimatedBudget"
            type="number"
            inputMode="decimal"
            min="5"
            max="10000"
            step="1"
            required
            value={values.estimatedBudget}
            onChange={(event) => onChange('estimatedBudget', event.target.value)}
            onBlur={() => onBlur('estimatedBudget')}
            placeholder="60"
            aria-invalid={Boolean(errors.estimatedBudget)}
            aria-describedby={
              errors.estimatedBudget
                ? 'create-request-estimatedBudget-error create-request-estimatedBudget-hint'
                : 'create-request-estimatedBudget-hint'
            }
            className={`block h-11 w-full rounded-xl border bg-[var(--color-surface)] ps-8 pe-3.5 text-sm font-medium text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:outline-none focus:ring-2 ${
              errors.estimatedBudget
                ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
                : 'border-[var(--meshwari-border-subtle)] hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/15'
            }`}
          />
        </div>

        {errors.estimatedBudget && (
          <p
            id="create-request-estimatedBudget-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--meshwari-error)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.estimatedBudget}
          </p>
        )}

        <p
          id="create-request-estimatedBudget-hint"
          className="mt-1.5 text-xs text-[var(--color-text-muted)]"
        >
          {t('createRequest.budget.estimatedBudgetHint')}
        </p>
      </div>

      {/* Task preferences checkbox card */}
      <div className="mt-5">
        <span className="block text-sm font-semibold text-[var(--color-text-primary)]">
          {t('createRequest.budget.taskPreferences')}
        </span>
        <label
          htmlFor="create-request-sendProgressUpdates"
          className={`mt-2 flex items-start gap-3 rounded-xl border p-3.5 transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)] focus-within:ring-offset-1 ${
            values.sendProgressUpdates
              ? 'border-[var(--color-primary-border)]/35 bg-[var(--color-primary-soft)]/40'
              : 'border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] hover:border-[var(--meshwari-border)]'
          }`}
        >
          <input
            id="create-request-sendProgressUpdates"
            name="sendProgressUpdates"
            type="checkbox"
            checked={values.sendProgressUpdates}
            onChange={(event) =>
              onChange('sendProgressUpdates', event.target.checked)
            }
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
              values.sendProgressUpdates
                ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--meshwari-border)] bg-[var(--color-surface)] text-transparent'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
          <span className="block">
            <span className="block text-sm font-semibold text-[var(--color-text-primary)]">
              {t('createRequest.budget.progressUpdatesTitle')}
            </span>
            <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
              {t('createRequest.budget.progressUpdatesDesc')}
            </span>
          </span>
        </label>
      </div>

      {/* Additional instructions */}
      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="create-request-additionalInstructions"
            className="block text-sm font-semibold text-[var(--color-text-primary)]"
          >
            {t('createRequest.budget.additionalInstructions')}{' '}
            <span className="font-normal text-[var(--color-text-muted)]">
              {t('createRequest.budget.optional')}
            </span>
          </label>
          <span className="text-[11px] text-[var(--color-text-muted)]">
            {formatNumber(instructionsLength, { language: i18n.language })}/
            {formatNumber(MAX_INSTRUCTIONS_LENGTH, { language: i18n.language })}
          </span>
        </div>

        <textarea
          id="create-request-additionalInstructions"
          name="additionalInstructions"
          rows={3}
          maxLength={MAX_INSTRUCTIONS_LENGTH}
          value={values.additionalInstructions}
          onChange={(event) =>
            onChange('additionalInstructions', event.target.value)
          }
          placeholder={t('createRequest.budget.additionalInstructionsPlaceholder')}
          aria-describedby="create-request-additionalInstructions-hint"
          className="mt-2 block w-full resize-y rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/15"
        />

        <p
          id="create-request-additionalInstructions-hint"
          className="mt-1.5 text-xs text-[var(--color-text-muted)]"
        >
          {t('createRequest.budget.additionalInstructionsHint')}
        </p>
      </div>

      {/* Budget guide info banner */}
      <div
        role="note"
        className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-4 py-3.5 text-xs leading-relaxed text-[var(--color-info)]"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-info)]"
          aria-hidden="true"
        />
        <p>
          <strong className="font-semibold text-[var(--color-info)]">
            {t('createRequest.budget.budgetGuideStrong')}
          </strong>{' '}
          {t('createRequest.budget.budgetGuideText')}
        </p>
      </div>

      {/* Form Footer Actions */}
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[var(--color-divider)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBackToProfile}
          className="w-full sm:w-auto text-[var(--color-text-primary)] border-[var(--color-border)]"
        >
          <ArrowLeft className="msw-rtl-flip h-4 w-4" aria-hidden="true" />
          {t('createRequest.budget.backToProfile')}
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full sm:w-auto sm:min-w-[180px]"
        >
          {t('createRequest.budget.sendRequest')}
          <ArrowRight
            className="msw-rtl-flip h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </Button>
      </div>
    </section>
  );
}

export default BudgetPreferencesSection;
