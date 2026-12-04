import { useState } from 'react';
import { Laptop, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../components/ui/badge';
import Button from '../../../components/ui/button';
import Modal from '../../../components/ui/modal';
import { useLogoutOthers } from '../../../hooks/auth/use-logout-others';
import { useSessions } from '../../../hooks/auth/use-sessions';
import { getLocalizedApiErrorMessage } from '../../../services/api/error-handler';

export function AdminSessionsModal({ isOpen, onClose }) {
  const { t, i18n } = useTranslation(['admin', 'common']);
  const { data: sessions = [], isLoading, error } = useSessions({ enabled: isOpen });
  const logoutOthersMutation = useLogoutOthers();
  const [feedback, setFeedback] = useState(null);

  const formatDate = (value) => {
    if (!value) return '—';
    try {
      return new Intl.DateTimeFormat(i18n.language === 'ar' ? 'ar-EG' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(value));
    } catch {
      return String(value);
    }
  };

  const handleLogoutOthers = async () => {
    setFeedback(null);
    try {
      await logoutOthersMutation.mutateAsync();
      setFeedback({ type: 'success', text: t('admin:sessionsModal.logoutOthersSuccess') });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: getLocalizedApiErrorMessage(err, t),
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('admin:sessionsModal.title')}
      subtitle={t('admin:sessionsModal.subtitle')}
      size="md"
      footer={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogoutOthers}
            disabled={logoutOthersMutation.isPending || isLoading}
          >
            {logoutOthersMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="h-3.5 w-3.5 msw-rtl-flip" aria-hidden="true" />
            )}
            <span>{t('admin:sessionsModal.logoutOthers')}</span>
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            {t('admin:sessionsModal.close')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {feedback && (
          <div
            role="status"
            className={`msw-banner-enter rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              feedback.type === 'success'
                ? 'border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success)]'
                : 'border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error)]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{t('admin:sessionsModal.loading')}</span>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-3.5 py-3 text-xs text-[var(--color-error)]">
            {getLocalizedApiErrorMessage(error, t)}
          </div>
        ) : sessions.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--color-text-muted)]">
            {t('admin:sessionsModal.empty')}
          </p>
        ) : (
          <ul className="space-y-2">
            {sessions.map((session, idx) => (
              <li
                key={session.id || idx}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] p-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
                    <Laptop className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-[var(--color-text-primary)]">
                        {session.userAgent || session.device || 'Admin Web Session'}
                      </span>
                      {(session.isCurrent || idx === 0) && (
                        <Badge intent="success" size="sm">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          {t('admin:sessionsModal.currentDevice')}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                      {t('admin:sessionsModal.createdAt')}: {formatDate(session.createdAt)} ·{' '}
                      {t('admin:sessionsModal.expiresAt')}: {formatDate(session.expiresAt)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}

export default AdminSessionsModal;
