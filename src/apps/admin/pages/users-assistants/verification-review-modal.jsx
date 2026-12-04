import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import Button from '../../../../components/ui/button';
import Modal from '../../../../components/ui/modal';
import { useProtectedImage } from '../../../../hooks/use-protected-image';
import { formatDate } from '../../../../i18n/formatters';
import { VERIFICATION_ENDPOINTS } from '../../../../services/api/verification.api';

const DOCUMENT_KINDS = ['front', 'back', 'selfie'];

function VerificationDocument({ requestId, kind }) {
  const { t } = useTranslation('admin');
  const { url, isLoading, error } = useProtectedImage(
    requestId ? VERIFICATION_ENDPOINTS.FILE(requestId, kind) : '',
    Boolean(requestId)
  );

  return (
    <figure className="space-y-2">
      <figcaption className="text-[11px] font-semibold text-[var(--color-text-muted)]">
        {t(`users.review.documents.${kind}`)}
      </figcaption>
      <div className="flex h-36 items-center justify-center overflow-hidden rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]">
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-[var(--color-text-muted)]" aria-hidden="true" />
        ) : error || !url ? (
          <p className="px-3 text-center text-[11px] text-[var(--color-error)]">
            {t('users.review.imageError')}
          </p>
        ) : (
          <img
            src={url}
            alt={t(`users.review.documents.${kind}`)}
            className="h-full w-full object-contain"
          />
        )}
      </div>
    </figure>
  );
}

export function VerificationReviewModal({
  request,
  isApproving,
  isRejecting,
  errorMessage,
  onClose,
  onApprove,
  onReject,
}) {
  const { t, i18n } = useTranslation(['admin', 'common']);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const isBusy = isApproving || isRejecting;
  const language = i18n.resolvedLanguage || i18n.language;

  const handleReject = () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setReasonError(t('admin:users.review.reasonRequired'));
      return;
    }
    if (trimmed.length > 255) {
      setReasonError(t('admin:users.review.reasonTooLong'));
      return;
    }
    setReasonError('');
    onReject(trimmed);
  };

  return (
    <Modal
      isOpen={Boolean(request)}
      onClose={() => !isBusy && onClose()}
      title={request ? t('admin:users.review.title', { name: request.fullName || '' }) : ''}
      subtitle={t('admin:users.review.subtitle')}
      size="lg"
      footer={
        <>
          <Button variant="outline" size="sm" disabled={isBusy} onClick={onClose}>
            {t('admin:common.close')}
          </Button>
          <Button variant="danger" size="sm" disabled={isBusy || !request} onClick={handleReject}>
            {isRejecting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            <span>{t('admin:users.review.reject')}</span>
          </Button>
          <Button variant="primary" size="sm" disabled={isBusy || !request} onClick={onApprove}>
            {isApproving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            <span>{t('admin:users.review.approve')}</span>
          </Button>
        </>
      }
    >
      {request && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t('admin:users.review.name')}
              </p>
              <p className="mt-0.5 font-semibold">{request.fullName || '—'}</p>
            </div>
            <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t('admin:users.detail.phone')}
              </p>
              <p className="mt-0.5 font-semibold" dir="ltr">
                {request.phone || '—'}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t('admin:users.review.submitted')}
              </p>
              <p className="mt-0.5 font-semibold">
                {request.createdAt
                  ? formatDate(request.createdAt, { language })
                  : '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {DOCUMENT_KINDS.map((kind) => (
              <VerificationDocument key={kind} requestId={request.id} kind={kind} />
            ))}
          </div>

          <label className="block text-xs">
            <span className="font-semibold text-[var(--color-text-primary)]">
              {t('admin:users.review.reasonLabel')}
            </span>
            <textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                if (reasonError) setReasonError('');
              }}
              maxLength={255}
              rows={3}
              disabled={isBusy}
              className="msw-input mt-1.5 w-full px-3 py-2 text-xs"
              placeholder={t('admin:users.review.reasonPlaceholder')}
            />
            {reasonError && (
              <p className="mt-1 text-[11px] text-[var(--color-error)]">{reasonError}</p>
            )}
          </label>

          {errorMessage && (
            <p role="alert" className="text-xs text-[var(--color-error)]">
              {errorMessage}
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
