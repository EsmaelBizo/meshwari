import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import { getLocalizedApiErrorMessage } from '../../../../../services/api/error-handler';
import ModalDialog from '../../../components/modal-dialog';

export function ChangePasswordModal({ isOpen, onClose, onSubmitSuccess }) {
  const { t } = useTranslation(['profile', 'common']);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [errorKey, setErrorKey] = useState('');
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inputType = showPasswords ? 'text' : 'password';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');

    if (!currentPassword) {
      setErrorKey('currentRequired');
      return;
    }

    if (newPassword.length < 8) {
      setErrorKey('newMinLength');
      return;
    }

    if (newPassword === currentPassword) {
      setErrorKey('sameAsCurrent');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorKey('mismatch');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitSuccess({
        oldPassword: currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setApiError(getLocalizedApiErrorMessage(error, t));
    } finally {
      setIsSubmitting(false);
    }
  };

  const errorText = errorKey
    ? t(`assistant.changePassword.errors.${errorKey}`)
    : apiError;

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('assistant.changePassword.title')}
      description={t('assistant.changePassword.description')}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="current-password"
            className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
          >
            {t('assistant.changePassword.currentPasswordLabel')}
          </label>
          <input
            id="current-password"
            type={inputType}
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => {
              setErrorKey('');
              setApiError('');
              setCurrentPassword(event.target.value);
            }}
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25"
          />
        </div>

        <div>
          <label
            htmlFor="new-password"
            className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
          >
            {t('assistant.changePassword.newPasswordLabel')}
          </label>
          <input
            id="new-password"
            type={inputType}
            autoComplete="new-password"
            placeholder={t('assistant.changePassword.newPasswordPlaceholder')}
            value={newPassword}
            onChange={(event) => {
              setErrorKey('');
              setApiError('');
              setNewPassword(event.target.value);
            }}
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25"
          />
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
          >
            {t('assistant.changePassword.confirmPasswordLabel')}
          </label>
          <input
            id="confirm-password"
            type={inputType}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => {
              setErrorKey('');
              setApiError('');
              setConfirmPassword(event.target.value);
            }}
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowPasswords((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--color-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded"
        >
          {showPasswords ? (
            <>
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('assistant.changePassword.hidePasswords')}</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('assistant.changePassword.showPasswords')}</span>
            </>
          )}
        </button>

        {errorText && (
          <p className="rounded-xl border border-[var(--color-error)] bg-[var(--meshwari-error-bg)]/50 px-3.5 py-2.5 text-xs font-medium text-[var(--meshwari-error)]">
            {errorText}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--color-divider)] pt-4 sm:flex-row sm:justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={isSubmitting} disabled={isSubmitting}>
            {t('assistant.changePassword.updateButton')}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}

export default ChangePasswordModal;
