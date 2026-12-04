import { AlertCircle, Laptop, Loader2, RefreshCw, Smartphone, Tablet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import StatusDot from '../../../../../components/ui/status-dot';
import { formatDate, formatTime } from '../../../../../i18n/formatters';
import MascotLoader from '../../../../../components/shared/mascot-loader/mascot-loader';
import ModalDialog from '../../../components/modal-dialog';

function detectDeviceType(userAgent = '') {
  const ua = String(userAgent).toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android/.test(ua)) return 'mobile';
  return 'desktop';
}

const DEVICE_ICONS = {
  desktop: Laptop,
  mobile: Smartphone,
  tablet: Tablet,
};

export function ActiveSessionsModal({
  isOpen,
  onClose,
  sessions = [],
  isLoading = false,
  error = null,
  isLoggingOutOthers = false,
  onRetry,
  onRevokeOtherSessions,
}) {
  const { t, i18n } = useTranslation(['profile', 'common']);
  const lang = i18n.resolvedLanguage || i18n.language;

  const otherSessionsCount = sessions.filter(
    (session) => !session.isCurrent
  ).length;

  const formatTimestamp = (isoString) => {
    if (!isoString) return '—';
    const dateStr = formatDate(isoString, { language: lang });
    const timeStr = formatTime(isoString, { language: lang });
    return `${dateStr} · ${timeStr}`;
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('assistant.activeSessions.title')}
      description={t('assistant.activeSessions.description')}
    >
      {isLoading ? (
        <div className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background)] px-4 py-6">
          <MascotLoader
            isLoading={isLoading}
            size="small"
            message={t('assistant.activeSessions.loading')}
          />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-8 text-center"
        >
          <AlertCircle
            className="h-6 w-6 text-[var(--color-error)]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[var(--color-error)]">
            {t('assistant.activeSessions.loadError')}
          </p>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('assistant.activeSessions.retry')}</span>
            </Button>
          )}
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background)] px-4 py-8 text-center">
          <p className="text-sm text-[var(--color-text-muted)]">
            {t('assistant.activeSessions.empty')}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-divider)] rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background)] px-4">
          {sessions.map((session) => {
            const deviceType = detectDeviceType(session.userAgent);
            const DeviceIcon = DEVICE_ICONS[deviceType] || Laptop;

            return (
              <div
                key={session.id}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-primary-text)] shadow-[var(--shadow-sm)]"
                  >
                    <DeviceIcon className="h-5 w-5" />
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        dir="ltr"
                        className="msw-ltr-isolate truncate text-sm font-semibold text-[var(--color-text-primary)]"
                      >
                        {session.userAgent || t('assistant.activeSessions.unknownDevice')}
                      </p>
                      {session.isCurrent && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
                          <StatusDot size="sm" />
                          <span>{t('assistant.activeSessions.thisDevice')}</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      {t('assistant.activeSessions.signedInAt', {
                        date: formatTimestamp(session.createdAt),
                      })}{' '}
                      &middot;{' '}
                      {t('assistant.activeSessions.expiresAt', {
                        date: formatTimestamp(session.expiresAt),
                      })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {!isLoading && !error && otherSessionsCount > 0 ? (
          <button
            type="button"
            disabled={isLoggingOutOthers}
            onClick={onRevokeOtherSessions}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-[var(--meshwari-error)] transition-colors hover:bg-[var(--meshwari-error-bg)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-error)]/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoggingOutOthers && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>
              {t('assistant.activeSessions.signOutAllOthers', {
                count: otherSessionsCount,
              })}
            </span>
          </button>
        ) : (
          <p className="text-xs text-[var(--color-text-muted)]">
            {!isLoading && !error && sessions.length > 0
              ? t('assistant.activeSessions.onlyCurrentActive')
              : ''}
          </p>
        )}

        <Button variant="primary" size="sm" onClick={onClose}>
          {t('common:actions.done')}
        </Button>
      </div>
    </ModalDialog>
  );
}

export default ActiveSessionsModal;
