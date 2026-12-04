import { useTranslation } from 'react-i18next';
import { Check, Clock, Copy } from 'lucide-react';
import StatusDot from '../../../components/ui/status-dot';

/**
 * Primary status highlight card for the assistant application.
 * Uses official Meshwari Deep Teal Deeper (--meshwari-teal-deeper) and Fresh Lime
 * (--meshwari-lime) tokens, and reuses the shared StatusDot component.
 */
export function StatusSummaryCard({
  referenceId,
  status,
  rejectionReason,
  copiedRef,
  onCopyReferenceId,
}) {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <section
      aria-labelledby="application-current-status-heading"
      className="meshwari-card-lift flex h-full flex-col justify-between gap-8 rounded-[28px] border border-white/10 bg-[var(--meshwari-teal-deeper)] p-6 text-white shadow-[var(--shadow-md)] sm:p-8"
    >
      <div>
        <div className="flex items-center gap-2.5">
          <StatusDot size="sm" />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#BFE3D8]">
            {t('applicationStatus.summary.eyebrow')}
          </p>
        </div>

        <h2
          id="application-current-status-heading"
          className="mt-3 msw-page-title text-3xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--meshwari-lime)] sm:text-[34px]"
        >
          {status === 'APPROVED'
            ? t('applicationStatus.summary.statusApproved')
            : status === 'REJECTED'
              ? t('applicationStatus.summary.statusRejected')
              : t('applicationStatus.summary.statusInReview')}
        </h2>
      </div>

      <div className="space-y-5">
        <p className="text-[15px] leading-relaxed text-[#D7ECE6] sm:text-base">
          {status === 'REJECTED' && rejectionReason
            ? t('applicationStatus.summary.rejectionReason', { reason: rejectionReason })
            : t('applicationStatus.summary.statusDescription')}
        </p>

        <div className="border-t border-white/15 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#BFE3D8]/85">
                {t('applicationStatus.summary.referenceIdLabel')}
              </p>
              <p
                dir="ltr"
                className="msw-ltr-isolate mt-0.5 truncate font-mono text-sm font-medium text-white"
              >
                {referenceId}
              </p>
            </div>

            <button
              type="button"
              onClick={onCopyReferenceId}
              aria-label={
                copiedRef
                  ? t('applicationStatus.summary.copiedAria')
                  : t('applicationStatus.summary.copyAria')
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--meshwari-lime)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--meshwari-teal-deeper)] cursor-pointer"
            >
              {copiedRef ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--meshwari-lime)]" aria-hidden="true" />
                  <span>{t('applicationStatus.summary.copiedButton')}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('applicationStatus.summary.copyButton')}</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-xs text-[#BFE3D8]">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('applicationStatus.summary.submittedAt')}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

export default StatusSummaryCard;
