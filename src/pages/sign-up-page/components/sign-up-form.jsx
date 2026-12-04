import { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info, Loader2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/ui/button';
import PasswordRequirements from './password-requirements';

function getInputClasses(hasError) {
  return [
    'w-full min-h-[44px] rounded-lg border px-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]/80 transition-colors duration-200 focus:outline-none focus:ring-2',
    hasError
      ? 'border-[var(--color-error)] bg-[var(--meshwari-error-bg)]/50 focus:border-[var(--color-error)] focus:bg-[var(--color-surface)] focus:ring-[var(--color-error)]/30'
      : 'border-[var(--color-border)] bg-[var(--color-background-secondary)] hover:border-[var(--color-primary-border)]/45 focus:border-[var(--color-primary-border)] focus:bg-[var(--color-surface)] focus:ring-[var(--color-focus-ring)]/20',
  ].join(' ');
}

const FEEDBACK_STYLES = {
  error: {
    container: 'border-[var(--color-error-border)] bg-[var(--meshwari-error-bg)] text-[var(--color-error)]',
    Icon: AlertCircle,
  },
  preview: {
    container: 'border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
    Icon: CheckCircle2,
  },
  info: {
    container: 'border-[var(--color-border)] bg-[var(--color-background-secondary)] text-[var(--color-text-primary)]',
    Icon: Info,
  },
};

export function SignUpForm({
  values,
  errors,
  passwordStatus,
  isSubmitting,
  feedback,
  onChange,
  onBlur,
  onSubmit,
  onDismissFeedback,
}) {
  const { t } = useTranslation('auth');
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const showLiveChecklist =
    isPasswordFocused || values.password.length > 0 || Boolean(errors.password);

  const feedbackStyle = feedback
    ? FEEDBACK_STYLES[feedback.type] || FEEDBACK_STYLES.info
    : null;
  const FeedbackIcon = feedbackStyle?.Icon;

  const feedbackParams = feedback?.params
    ? {
        ...feedback.params,
        ...(feedback.params.providerKey
          ? { provider: t(feedback.params.providerKey) }
          : {}),
      }
    : undefined;

  const firstNameError = errors.firstName ? t(`signup.validation.${errors.firstName}`) : '';
  const lastNameError = errors.lastName ? t(`signup.validation.${errors.lastName}`) : '';
  const phoneError = errors.phone ? t(`signup.validation.${errors.phone}`) : '';
  const passwordError = errors.password ? t(`signup.validation.${errors.password}`) : '';

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {feedback && feedbackStyle ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${feedbackStyle.container}`}
        >
          <FeedbackIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {feedback.titleKey ? t(feedback.titleKey, feedbackParams) : feedback.title}
            </p>
            <p className="mt-0.5 opacity-90">
              {feedback.messageKey ? t(feedback.messageKey, feedbackParams) : feedback.message}
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissFeedback}
            aria-label={t('signup.dismissMessage')}
            className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
        <div>
          <label
            htmlFor="signup-first-name"
            className="mb-1.5 block text-[13px] font-medium text-[var(--color-primary-text)]"
          >
            {t('signup.firstNameLabel')}
          </label>
          <input
            id="signup-first-name"
            name="firstName"
            type="text"
            autoComplete="given-name"
            disabled={isSubmitting}
            placeholder={t('signup.firstNamePlaceholder')}
            value={values.firstName}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={Boolean(firstNameError)}
            aria-describedby={firstNameError ? 'signup-first-name-error' : undefined}
            className={getInputClasses(Boolean(firstNameError))}
            required
          />
          {firstNameError ? (
            <p
              id="signup-first-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
            >
              {firstNameError}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="signup-last-name"
            className="mb-1.5 block text-[13px] font-medium text-[var(--color-primary-text)]"
          >
            {t('signup.lastNameLabel')}
          </label>
          <input
            id="signup-last-name"
            name="lastName"
            type="text"
            autoComplete="family-name"
            disabled={isSubmitting}
            placeholder={t('signup.lastNamePlaceholder')}
            value={values.lastName}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={Boolean(lastNameError)}
            aria-describedby={lastNameError ? 'signup-last-name-error' : undefined}
            className={getInputClasses(Boolean(lastNameError))}
            required
          />
          {lastNameError ? (
            <p
              id="signup-last-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
            >
              {lastNameError}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="signup-phone"
          className="mb-1.5 block text-[13px] font-medium text-[var(--color-primary-text)]"
        >
          {t('signup.phoneLabel')}
        </label>
        <input
          id="signup-phone"
          name="phone"
          type="tel"
          dir="ltr"
          autoComplete="tel"
          inputMode="tel"
          disabled={isSubmitting}
          placeholder={t('signup.phonePlaceholder')}
          value={values.phone}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? 'signup-phone-error' : undefined}
          className={`${getInputClasses(Boolean(phoneError))} text-start`}
          required
        />
        {phoneError ? (
          <p
            id="signup-phone-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
          >
            {phoneError}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="signup-password"
          className="mb-1.5 block text-[13px] font-medium text-[var(--color-primary-text)]"
        >
          {t('signup.passwordLabel')}
        </label>
        <div className="relative">
          <input
            id="signup-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            disabled={isSubmitting}
            placeholder={t('signup.passwordPlaceholder')}
            value={values.password}
            onChange={onChange}
            onFocus={() => setIsPasswordFocused(true)}
            onBlur={(event) => {
              setIsPasswordFocused(false);
              onBlur(event);
            }}
            aria-invalid={Boolean(passwordError)}
            aria-describedby={
              passwordError
                ? 'signup-password-error password-requirements'
                : 'password-requirements'
            }
            className={`${getInputClasses(Boolean(passwordError))} ps-3.5 pe-20`}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isSubmitting}
            aria-label={showPassword ? t('login.hidePasswordAria') : t('login.showPasswordAria')}
            aria-pressed={showPassword}
            className="absolute end-1.5 top-1/2 inline-flex min-h-[34px] -translate-y-1/2 items-center gap-1 rounded-md px-2 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft-hover)]/70 hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{showPassword ? t('login.hidePassword') : t('login.showPassword')}</span>
          </button>
        </div>

        {passwordError ? (
          <p
            id="signup-password-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
          >
            {passwordError}
          </p>
        ) : null}

        <PasswordRequirements
          passwordStatus={passwordStatus}
          showLiveChecklist={showLiveChecklist}
        />
      </div>

      <div className="pt-1">
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="w-full rounded-lg text-[15px] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:transform-none"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t('signup.submitLoading')}</span>
            </>
          ) : (
            <span>{t('signup.submitIdle')}</span>
          )}
        </Button>
      </div>
    </form>
  );
}

export default SignUpForm;
