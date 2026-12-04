import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Paperclip, Plus, Trash2, X } from 'lucide-react';
import Button from '../../../components/ui/button';
import { formatCurrency } from '../../../i18n/formatters';

/**
 * Accessible dialog for logging task completion proof and eligible
 * reimbursable expenses with live total calculation and form validation.
 * Mounted conditionally by parent so form state initializes cleanly.
 */
export function CompletionExpensesModal({
  task,
  existingRecord,
  onClose,
  onSubmitCompletion,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  const [proofNote, setProofNote] = useState(existingRecord?.proofNote ?? '');
  const [proofFileName, setProofFileName] = useState(existingRecord?.proofFileName ?? '');
  const [expenses, setExpenses] = useState(() =>
    (existingRecord?.expenses ?? []).map((item) => ({
      ...item,
      amount: String(item.amount),
    }))
  );
  const [errorKey, setErrorKey] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAddExpenseRow = () => {
    setExpenses((prev) => [
      ...prev,
      { id: `exp-${Date.now()}-${prev.length}`, description: '', amount: '' },
    ]);
  };

  const handleUpdateExpense = (id, field, value) => {
    setExpenses((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveExpense = (id) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setProofFileName(file.name);
    }
  };

  const expensesTotal = expenses.reduce((sum, item) => {
    const parsed = Number.parseFloat(item.amount);
    return sum + (Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
  }, 0);

  const combinedTotal = task.paymentAmount + expensesTotal;

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!proofNote.trim()) {
      setErrorKey('errorProofRequired');
      return;
    }

    const hasInvalidExpense = expenses.some((item) => {
      const hasDesc = item.description.trim().length > 0;
      const parsedAmount = Number.parseFloat(item.amount);
      const hasValidAmount = Number.isFinite(parsedAmount) && parsedAmount > 0;
      return !hasDesc || !hasValidAmount;
    });

    if (hasInvalidExpense) {
      setErrorKey('errorInvalidExpense');
      return;
    }

    setErrorKey('');
    onSubmitCompletion({
      proofNote: proofNote.trim(),
      proofFileName,
      expenses: expenses.map((item) => ({
        ...item,
        description: item.description.trim(),
        amount: Number.parseFloat(item.amount),
      })),
      expensesTotal,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="completion-expenses-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--color-modal-backdrop)] p-0 sm:p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-lg)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="completion-expenses-title"
              className="font-display text-xl font-bold text-[var(--color-text-primary)]"
            >
              {t('activeTask.completionModal.title')}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              {t('activeTask.completionModal.subtitle', { code: task.code })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('activeTask.completionModal.closeAria')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
          {errorKey && (
            <div
              role="alert"
              className="rounded-2xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-3 text-xs font-medium text-[var(--color-error)]"
            >
              {t(`activeTask.completionModal.${errorKey}`)}
            </div>
          )}

          {/* Proof Note */}
          <div>
            <label
              htmlFor="completion-proof-note"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]"
            >
              {t('activeTask.completionModal.proofNoteLabel')}{' '}
              <span className="text-[var(--color-primary-text)]">*</span>
            </label>
            <textarea
              id="completion-proof-note"
              rows={3}
              required
              value={proofNote}
              onChange={(event) => {
                setProofNote(event.target.value);
                if (errorKey) setErrorKey('');
              }}
              placeholder={t('activeTask.completionModal.proofNotePlaceholder')}
              className="mt-2 w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
            />
          </div>

          {/* Proof Photo Attachment (Frontend-only selector) */}
          <div>
            <label
              htmlFor="completion-proof-file"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]"
            >
              {t('activeTask.completionModal.proofFileLabel')}
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
              <label
                htmlFor="completion-proof-file"
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)]"
              >
                <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {proofFileName
                    ? t('activeTask.completionModal.changeFile')
                    : t('activeTask.completionModal.attachFile')}
                </span>
                <input
                  id="completion-proof-file"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <span className="min-w-0 flex-1 truncate text-xs text-[var(--color-text-secondary)]">
                {proofFileName || t('activeTask.completionModal.noFileSelected')}
              </span>
            </div>
          </div>

          {/* Reimbursable Expenses */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
                {t('activeTask.completionModal.eligibleExpenses')}
              </span>
              <button
                type="button"
                onClick={handleAddExpenseRow}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t('activeTask.completionModal.addExpense')}
              </button>
            </div>

            {expenses.length === 0 ? (
              <p className="mt-2 rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-background)] px-4 py-3 text-xs text-[var(--color-text-muted)]">
                {t('activeTask.completionModal.noExpensesHint')}
              </p>
            ) : (
              <div className="mt-2 space-y-2.5">
                {expenses.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_110px_auto] items-center"
                  >
                    <input
                      type="text"
                      aria-label={t('activeTask.completionModal.expenseDescAria', {
                        index: idx + 1,
                      })}
                      value={item.description}
                      onChange={(event) =>
                        handleUpdateExpense(item.id, 'description', event.target.value)
                      }
                      placeholder={t('activeTask.completionModal.expenseDescPlaceholder')}
                      className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
                    />
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      dir="ltr"
                      aria-label={t('activeTask.completionModal.expenseAmountAria', {
                        index: idx + 1,
                      })}
                      value={item.amount}
                      onChange={(event) =>
                        handleUpdateExpense(item.id, 'amount', event.target.value)
                      }
                      placeholder="0.00"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm tabular-nums text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveExpense(item.id)}
                      aria-label={t('activeTask.completionModal.removeExpenseAria', {
                        index: idx + 1,
                      })}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-[var(--color-error-bg)] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payout Summary */}
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] p-4 space-y-1.5 text-sm">
            <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
              <span>{t('activeTask.completionModal.baseTaskPayment')}</span>
              <span dir="ltr" className="font-medium tabular-nums text-[var(--color-text-primary)] msw-ltr-isolate">
                {formatCurrency(task.paymentAmount, { language })}
              </span>
            </div>
            <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
              <span>{t('activeTask.completionModal.reimbursableExpenses')}</span>
              <span dir="ltr" className="font-medium tabular-nums text-[var(--color-text-primary)] msw-ltr-isolate">
                {formatCurrency(expensesTotal, { language })}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2 font-display font-bold text-[var(--color-primary-text)]">
              <span>{t('activeTask.completionModal.estimatedPayout')}</span>
              <span dir="ltr" className="tabular-nums msw-ltr-isolate">
                {formatCurrency(combinedTotal, { language })}
              </span>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button variant="outline" size="sm" onClick={onClose} className="w-full sm:w-auto">
              {t('activeTask.completionModal.cancel')}
            </Button>
            <Button type="submit" variant="primary" size="sm" className="w-full sm:w-auto">
              {t('activeTask.completionModal.saveCompletion')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CompletionExpensesModal;
