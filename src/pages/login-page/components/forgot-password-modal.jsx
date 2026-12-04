import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/ui/button';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordModal({ isOpen, initialEmail = '', onClose }) {
  if (!isOpen) {
    return null;
  }

  return (
    <ForgotPasswordDialog
      key={initialEmail}
      initialEmail={initialEmail}
      onClose={onClose}
    />
  );
}

function ForgotPasswordDialog({ initialEmail = '', onClose }) {
  const { t } = useTranslation(['auth', 'common']);
  const [email, setEmail] = useState(initialEmail);
  const [errorKey, setErrorKey] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const errorMessage = errorKey ? t(`auth:login.validation.${errorKey}`) : '';

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setErrorKey('emailRequired');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmed)) {
      setErrorKey('emailInvalid');
      return;
    }

    setErrorKey('');
    setSubmittedEmail(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] rounded-3xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="forgot-password-title"
              className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--color-text-primary)]"
            >
              {t('auth:forgotPassword.title')}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {t('auth:forgotPassword.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('auth:forgotPassword.closeAria')}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {submittedEmail ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-2xl border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] p-4 text-sm text-[var(--color-primary-text)]">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{t('auth:forgotPassword.previewTitle')}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {t('auth:forgotPassword.previewMessageBefore')}{' '}
                    <span
                      dir="ltr"
                      className="msw-ltr-isolate font-semibold text-[var(--color-text-primary)]"
                    >
                      {submittedEmail}
                    </span>
                    . {t('auth:forgotPassword.previewMessageAfter')}
                  </p>
                </div>
              </div>
            </div>

            <Button type="button" variant="primary" size="md" onClick={onClose} className="w-full">
              {t('auth:forgotPassword.backToLogin')}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="reset-email"
                className="mb-2 block text-sm font-semibold text-[var(--color-primary-text)]"
              >
                {t('auth:login.emailLabel')}
              </label>
              <input
                ref={inputRef}
                id="reset-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (errorKey) setErrorKey('');
                }}
                placeholder={t('auth:login.emailPlaceholder')}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? 'reset-email-error' : undefined}
                className={`min-h-[46px] w-full rounded-xl border bg-[var(--color-background-secondary)] px-4 py-2.5 text-start text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 ${
                  errorMessage
                    ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
                    : 'border-[var(--color-border)] hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)]'
                }`}
              />
              {errorMessage && (
                <p
                  id="reset-email-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={onClose}
                className="w-full sm:w-auto sm:flex-1"
              >
                {t('common:actions.cancel')}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full sm:w-auto sm:flex-1"
              >
                {t('common:actions.continue')}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ForgotPasswordModal;
