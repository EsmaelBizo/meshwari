import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Paperclip,
  Plus,
  ReceiptText,
  Trash2,
  X,
} from 'lucide-react';
import Button from '../../../../components/ui/button';
import { formatNumber } from '../../../../i18n/formatters';
import { RECEIPT_CONSTRAINTS } from '../../data/task-completion-data';
import { formatCurrency } from '../../utils/format-currency';

/**
 * Section 4: Reimbursable expenses entry form, logged receipts list,
 * submission readiness summary, and primary Submit for Client Review CTA.
 */
export function ExpensesReceiptsSection({
  expenses,
  totalExpenses,
  expenseDescription,
  onChangeDescription,
  expenseAmount,
  onChangeAmount,
  pendingReceipt,
  expenseError,
  onSelectReceipt,
  onClearReceipt,
  onAddExpense,
  onRemoveExpense,
  completedStepsCount,
  totalStepsCount,
  hasProofPhoto,
  isSubmitted,
  isSubmitting = false,
  submissionError,
  onRequestSubmit,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const receiptInputRef = useRef(null);

  const handleReceiptChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onSelectReceipt(file);
    }
    event.target.value = '';
  };

  const allStepsDone = totalStepsCount === 0 || completedStepsCount === totalStepsCount;
  const formattedTotal = formatCurrency(totalExpenses, language);

  return (
    <section
      aria-labelledby="expenses-receipts-heading"
      className="flex h-full flex-col justify-between gap-6"
    >
      <div>
        {/* Section header + live total pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="expenses-receipts-heading"
            className="font-display text-base sm:text-[17px] font-bold text-[var(--meshwari-pine)]"
          >
            {t('taskCompletion.expenses.heading')}
          </h2>

          <span
            dir="ltr"
            aria-live="polite"
            aria-label={t('taskCompletion.expenses.totalAria', {
              amount: formattedTotal,
            })}
            className="inline-flex items-center rounded-full bg-[var(--meshwari-mint)] px-4 py-1.5 font-display text-base sm:text-[17px] font-extrabold tabular-nums text-[var(--color-primary-text)] msw-ltr-isolate"
          >
            {formattedTotal}
          </span>
        </div>

        {/* Add Expense Form */}
        <form
          onSubmit={onAddExpense}
          noValidate
          className="mt-4 rounded-2xl border border-[var(--meshwari-mint)] bg-[var(--meshwari-mist)]/80 p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <label
                htmlFor="expense-details-input"
                className="block text-xs font-semibold text-[var(--meshwari-pine)]"
              >
                {t('taskCompletion.expenses.detailsLabel')}
              </label>
              <input
                id="expense-details-input"
                type="text"
                value={expenseDescription}
                disabled={isSubmitted || isSubmitting}
                onChange={(event) => onChangeDescription(event.target.value)}
                placeholder={t('taskCompletion.expenses.detailsPlaceholder')}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--meshwari-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--meshwari-pine)] placeholder:text-[var(--meshwari-ink-subtle)] transition-colors focus:border-[var(--meshwari-teal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 disabled:cursor-not-allowed disabled:opacity-70"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="expense-amount-input"
                className="block text-xs font-semibold text-[var(--meshwari-pine)]"
              >
                {t('taskCompletion.expenses.amountLabel')}
              </label>
              <input
                id="expense-amount-input"
                type="number"
                inputMode="decimal"
                dir="ltr"
                min="0"
                step="0.01"
                value={expenseAmount}
                disabled={isSubmitted}
                onChange={(event) => onChangeAmount(event.target.value)}
                placeholder="0.00"
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--meshwari-border)] bg-[var(--color-surface)] px-3.5 text-sm tabular-nums text-[var(--meshwari-pine)] placeholder:text-[var(--meshwari-ink-subtle)] transition-colors focus:border-[var(--meshwari-teal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 disabled:cursor-not-allowed disabled:opacity-70"
              />
            </div>
          </div>

          <input
            ref={receiptInputRef}
            type="file"
            accept={RECEIPT_CONSTRAINTS.acceptedExtensions}
            onChange={handleReceiptChange}
            disabled={isSubmitted}
            aria-label={t('taskCompletion.expenses.attachReceiptAria')}
            className="sr-only"
          />

          <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <button
                type="button"
                disabled={isSubmitted}
                onClick={() => receiptInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs sm:text-[13px] font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--meshwari-mint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                <Paperclip className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {pendingReceipt
                    ? t('taskCompletion.expenses.changeReceipt')
                    : t('taskCompletion.expenses.attachReceipt')}
                </span>
              </button>

              {pendingReceipt && (
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--meshwari-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--meshwari-pine)]">
                  <span className="truncate max-w-[140px]">
                    {pendingReceipt.name}
                  </span>
                  {!isSubmitted && (
                    <button
                      type="button"
                      onClick={onClearReceipt}
                      aria-label={t('taskCompletion.expenses.removeReceiptAria', {
                        name: pendingReceipt.name,
                      })}
                      className="rounded-full p-0.5 text-[var(--meshwari-ink-muted)] hover:bg-[var(--meshwari-surface)] hover:text-[var(--color-error)] cursor-pointer"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitted}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[var(--meshwari-border)] bg-[var(--color-surface)] px-4 py-2 text-xs sm:text-[13px] font-semibold text-[var(--meshwari-pine)] shadow-[0_2px_6px_rgba(0,60,57,0.05)] transition-colors hover:border-[var(--meshwari-teal)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t('taskCompletion.expenses.addExpense')}</span>
            </button>
          </div>

          {expenseError && (
            <p role="alert" className="mt-2.5 text-xs font-medium text-[var(--color-error)]">
              {expenseError}
            </p>
          )}
        </form>

        {/* Logged Expenses List */}
        <div className="mt-4">
          {expenses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--meshwari-border)] bg-[var(--meshwari-surface)] px-4 py-6 text-center">
              <p className="text-sm font-semibold text-[var(--meshwari-pine)]">
                {t('taskCompletion.expenses.emptyTitle')}
              </p>
              <p className="mt-1 text-xs text-[var(--meshwari-ink-muted)]">
                {t('taskCompletion.expenses.emptyDescription')}
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5" aria-label={t('taskCompletion.expenses.listAria')}>
              {expenses.map((item) => {
                const localizedDesc = t(`taskCompletion.expenses.mock.${item.id}`, {
                  defaultValue: item.description,
                });
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--meshwari-mint)] bg-[var(--meshwari-mist)]/80 px-3.5 py-3 transition-colors hover:border-[var(--meshwari-teal)]/35"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--meshwari-mint)] text-[var(--color-primary-text)]"
                      >
                        <ReceiptText className="h-5 w-5" />
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--meshwari-pine)]">
                          {localizedDesc}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[var(--meshwari-ink-muted)]">
                          {item.receiptName
                            ? t('taskCompletion.expenses.receiptPrefix', {
                                name: item.receiptName,
                              })
                            : t('taskCompletion.expenses.noReceipt')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                      <span
                        dir="ltr"
                        className="font-display text-sm sm:text-[15px] font-bold tabular-nums text-[var(--meshwari-pine)] msw-ltr-isolate"
                      >
                        {formatCurrency(item.amount, language)}
                      </span>

                      {!isSubmitted && (
                        <button
                          type="button"
                          onClick={() => onRemoveExpense(item.id)}
                          aria-label={t('taskCompletion.expenses.removeExpenseAria', {
                            description: localizedDesc,
                          })}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--meshwari-ink-subtle)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-error)]/30 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Readiness strip + Primary CTA */}
      <div className="space-y-3 border-t border-[var(--meshwari-mint)] pt-4">
        <div
          aria-label={t('taskCompletion.expenses.readinessAria')}
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--meshwari-ink-soft)]"
        >
          <span className="inline-flex items-center gap-1.5">
            {allStepsDone ? (
              <CheckCircle2
                className="h-3.5 w-3.5 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="h-3.5 w-3.5 text-[var(--meshwari-ink-subtle)]"
                aria-hidden="true"
              />
            )}
            <span>
              {t('taskCompletion.expenses.stepsReadiness', {
                completed: formatNumber(completedStepsCount, { language }),
                total: formatNumber(totalStepsCount, { language }),
              })}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            {hasProofPhoto ? (
              <CheckCircle2
                className="h-3.5 w-3.5 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="h-3.5 w-3.5 text-[var(--meshwari-ink-subtle)]"
                aria-hidden="true"
              />
            )}
            <span>
              {t('taskCompletion.expenses.proofReadiness', {
                status: hasProofPhoto
                  ? t('taskCompletion.expenses.attached')
                  : t('taskCompletion.expenses.required'),
              })}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <ReceiptText
              className="h-3.5 w-3.5 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <span>
              {t('taskCompletion.expenses.expenseCount', {
                count: expenses.length,
              })}
            </span>
          </span>
        </div>

        {submissionError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] px-3.5 py-2.5 text-xs font-medium text-amber-900"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
              aria-hidden="true"
            />
            <span>{submissionError}</span>
          </div>
        )}

        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={isSubmitted || isSubmitting}
          onClick={onRequestSubmit}
          className="w-full disabled:cursor-not-allowed disabled:opacity-65"
        >
          <span>
            {isSubmitted
              ? t('taskCompletion.expenses.submitSubmitted')
              : t('taskCompletion.expenses.submitCta')}
          </span>
          {!isSubmitted && (
            <ArrowRight
              className="h-4 w-4 msw-rtl-flip transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              aria-hidden="true"
            />
          )}
        </Button>
      </div>
    </section>
  );
}

export default ExpensesReceiptsSection;
