import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Calendar, ShieldCheck, X } from 'lucide-react';
import Button from '../../../components/ui/button';
import StatusDot from '../../../components/ui/status-dot';
import { ROUTES } from '../../../constants/route-name';
import { formatDate } from '../../../i18n/formatters';

/**
 * Frontend-only modal previewing the assistant's payout account details and
 * settlement schedule. Does not modify backend data or simulate payment edits.
 */
export function PayoutSettingsModal({ isOpen, onClose, payoutAccount }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const bankName = t('earningsSettlements.mock.payoutAccount.bankName', {
    defaultValue: payoutAccount.bankName,
  });
  const accountHolder = t('earningsSettlements.mock.payoutAccount.accountHolder', {
    defaultValue: payoutAccount.accountHolder,
  });
  const payoutCadence = t('earningsSettlements.mock.payoutAccount.payoutCadence', {
    defaultValue: payoutAccount.payoutCadence,
  });
  const nextPayoutDate = payoutAccount.nextPayoutIsoDate
    ? formatDate(payoutAccount.nextPayoutIsoDate, {
        language,
        month: 'short',
        day: 'numeric',
      })
    : payoutAccount.nextPayoutDate;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payout-settings-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--color-modal-backdrop)] p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)] sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-primary-text)]">
              {t('earningsSettlements.payoutModal.eyebrow')}
            </p>
            <h2
              id="payout-settings-modal-title"
              className="mt-1 font-display text-xl font-bold text-[var(--color-text-primary)]"
            >
              {t('earningsSettlements.payoutModal.title')}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t('earningsSettlements.payoutModal.closeAria')}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-transparent text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-start gap-3.5 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-4">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {bankName}
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary-text)]">
                  <StatusDot size="sm" />
                  {t('earningsSettlements.payoutModal.primary')}
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {t('earningsSettlements.payoutModal.accountHolder')}{' '}
                <span className="font-medium text-[var(--color-text-primary)]">{accountHolder}</span>
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                {t('earningsSettlements.payoutModal.endingIn', {
                  account: payoutAccount.maskedAccount,
                  currency: payoutAccount.currency,
                })}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-4">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                {t('earningsSettlements.payoutModal.settlementSchedule')}
              </p>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {payoutCadence}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--color-primary-text)]">
                {t('earningsSettlements.payoutModal.nextScheduledBatch', {
                  date: nextPayoutDate,
                })}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[var(--color-border)]/80 bg-[var(--color-primary-soft)]/70 p-3.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
            <p>{t('earningsSettlements.payoutModal.previewNotice')}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            to={ROUTES.ASSISTANT_PROFILE_SETTINGS}
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {t('earningsSettlements.payoutModal.profileSettings')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {t('earningsSettlements.payoutModal.done')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PayoutSettingsModal;
