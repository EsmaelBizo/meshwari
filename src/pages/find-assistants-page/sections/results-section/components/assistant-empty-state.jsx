import { SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';

/**
 * Empty state displayed when no assistants match the active search or filters.
 */
export function AssistantEmptyState({ onReset }) {
  const { t } = useTranslation(['services', 'common']);

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
        <SearchX className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-[var(--color-text-primary)]">
        {t('findAssistants.empty.title')}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[var(--color-text-muted)]">
        {t('findAssistants.empty.description')}
      </p>
      <Button variant="primary" size="sm" onClick={onReset} className="mt-5">
        {t('findAssistants.empty.resetCta')}
      </Button>
    </div>
  );
}

export default AssistantEmptyState;
