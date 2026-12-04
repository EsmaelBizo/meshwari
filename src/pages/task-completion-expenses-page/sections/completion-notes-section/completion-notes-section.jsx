import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../../../i18n/formatters';
import { NOTES_MAX_LENGTH } from '../../data/task-completion-data';

const QUICK_NOTE_KEYS = ['handedDirect', 'leftConcierge', 'insulatedBag'];

/**
 * Section 3: Optional completion notes textarea with character counter
 * and quick-insert handoff chips.
 */
export function CompletionNotesSection({
  notes,
  onChangeNotes,
  onAppendQuickNote,
  disabled = false,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  return (
    <section aria-labelledby="completion-notes-heading">
      <div className="flex items-center justify-between gap-2">
        <label
          id="completion-notes-heading"
          htmlFor="completion-notes-textarea"
          className="font-display text-base sm:text-[17px] font-bold text-[var(--meshwari-pine)]"
        >
          {t('taskCompletion.notes.heading')}
        </label>
        <span className="text-xs tabular-nums text-[var(--meshwari-ink-subtle)]">
          {formatNumber(notes.length, { language })} / {formatNumber(NOTES_MAX_LENGTH, { language })}
        </span>
      </div>

      <textarea
        id="completion-notes-textarea"
        rows={3}
        value={notes}
        disabled={disabled}
        maxLength={NOTES_MAX_LENGTH}
        onChange={(event) => onChangeNotes(event.target.value)}
        placeholder={t('taskCompletion.notes.placeholder')}
        className="mt-3.5 w-full resize-y rounded-xl border border-[var(--meshwari-border)]/80 bg-[var(--meshwari-mist)]/75 px-4 py-3 text-sm leading-relaxed text-[var(--meshwari-pine)] placeholder:text-[var(--meshwari-ink-subtle)] transition-colors focus:border-[var(--meshwari-teal)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 disabled:cursor-not-allowed disabled:opacity-75"
      />

      {!disabled && onAppendQuickNote && (
        <div
          className="mt-2.5 flex flex-wrap gap-1.5"
          aria-label={t('taskCompletion.notes.quickNotesAria')}
        >
          {QUICK_NOTE_KEYS.map((key) => {
            const chip = t(`taskCompletion.notes.quickNotes.${key}`);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onAppendQuickNote(chip)}
                className="rounded-full border border-[var(--meshwari-border)] bg-[var(--meshwari-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--meshwari-ink-soft)] transition-colors hover:border-[var(--meshwari-teal)] hover:bg-[var(--meshwari-mist)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                + {chip}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CompletionNotesSection;
