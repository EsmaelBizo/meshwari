import { AlertCircle, Inbox, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../ui/button';
import MascotLoader from '../../mascot-loader/mascot-loader';

export function ServiceSelectionLoading() {
  const { t } = useTranslation(['services', 'common']);

  return (
    <div className="rounded-[18px] border border-[var(--color-divider)] bg-[var(--color-background)] px-4 py-6">
      <MascotLoader
        isLoading
        size="small"
        message={t('serviceSelectionModal.loadingAria')}
      />
    </div>
  );
}

export function ServiceSelectionEmpty({ assistantName }) {
  const { t } = useTranslation(['services', 'common']);

  return (
    <div className="flex flex-col items-center justify-center rounded-[18px] border border-dashed border-[var(--color-border)] bg-[var(--color-background)] px-5 py-8 text-center">
      <span
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
      >
        <Inbox className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <h3 className="mt-3.5 font-display text-base font-bold text-[var(--color-text-primary)]">
        {t('serviceSelectionModal.emptyTitle')}
      </h3>
      <p className="mt-1 max-w-xs text-sm leading-relaxed text-[var(--color-text-muted)]">
        {assistantName
          ? t('serviceSelectionModal.emptyWithAssistant', { assistantName })
          : t('serviceSelectionModal.emptyDefault')}
      </p>
    </div>
  );
}

export function ServiceSelectionError({ error, onRetry }) {
  const { t } = useTranslation(['services', 'common']);
  const message =
    typeof error === 'string'
      ? error
      : error?.message || t('serviceSelectionModal.errorDefault');

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[18px] border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-5 py-7 text-center"
    >
      <span
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-error-bg)] text-[var(--color-error)]"
      >
        <AlertCircle className="h-5 w-5" strokeWidth={1.9} />
      </span>
      <h3 className="mt-3 font-display text-base font-bold text-[var(--color-text-primary)]">
        {t('serviceSelectionModal.errorTitle')}
      </h3>
      <p className="mt-1 max-w-xs text-sm leading-relaxed text-[var(--color-text-secondary)]">
        {message}
      </p>
      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-4"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t('serviceSelectionModal.retry')}
        </Button>
      ) : null}
    </div>
  );
}
