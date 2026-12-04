import { useTranslation } from 'react-i18next';
import { CheckCircle2, Download, X } from 'lucide-react';

export function EarningsHeaderSection({
  onExport,
  canExport,
  exportNotice,
  onDismissExportNotice,
}) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <header className="meshwari-rise-in flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)] sm:text-[32px]">
            {t('earningsSettlements.header.title')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-[15px]">
            {t('earningsSettlements.header.subtitle')}
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onExport}
            disabled={!canExport}
            className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-hover-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-[13px]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('earningsSettlements.header.exportStatement')}</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] px-4 py-3 text-sm text-[var(--color-text-primary)]"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <p className="leading-snug">{exportNotice}</p>
          </div>
          <button
            type="button"
            onClick={onDismissExportNotice}
            aria-label={t('earningsSettlements.header.dismissExportAria')}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-glass)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </header>
  );
}

export default EarningsHeaderSection;
