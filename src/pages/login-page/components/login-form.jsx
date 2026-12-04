import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/ui/button';

export function LoginForm({
  values,
  errors,
  showPassword,
  isSubmitting,
  isDisabled,
  onFieldChange,
  onFieldBlur,
  onTogglePassword,
  onOpenForgotPassword,
  onSubmit,
}) {
  const { t } = useTranslation('auth');
  const phoneErrorId = 'login-phone-error';
  const passwordErrorId = 'login-password-error';

  const phoneErrorText = errors.phone ? t(`login.validation.${errors.phone}`) : '';
  const passwordErrorText = errors.password ? t(`login.validation.${errors.password}`) : '';

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {/* Phone number field */}
      <div>
        <label
          htmlFor="login-phone"
          className="mb-2 block text-sm font-semibold text-[var(--color-primary-text)]"
        >
          {t('login.phoneLabel')}
        </label>
        <input
          id="login-phone"
          name="phone"
          type="tel"
          dir="ltr"
          autoComplete="tel"
          inputMode="tel"
          required
          disabled={isDisabled}
          value={values.phone}
          onChange={onFieldChange('phone')}
          onBlur={onFieldBlur('phone')}
          placeholder={t('login.phonePlaceholder')}
          aria-invalid={Boolean(phoneErrorText)}
          aria-describedby={phoneErrorText ? phoneErrorId : undefined}
          className={`min-h-[46px] w-full rounded-xl border bg-[var(--color-background-secondary)] px-4 py-2.5 text-start text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 disabled:cursor-not-allowed disabled:opacity-60 ${
            phoneErrorText
              ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
              : 'border-[var(--color-border)] hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)]'
          }`}
        />
        {phoneErrorText && (
          <p
            id={phoneErrorId}
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{phoneErrorText}</span>
          </p>
        )}
      </div>

      {/* Password field */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor="login-password"
            className="block text-sm font-semibold text-[var(--color-primary-text)]"
          >
            {t('login.passwordLabel')}
          </label>
          <button
            type="button"
            onClick={onOpenForgotPassword}
            disabled={isDisabled}
            className="rounded text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:text-[var(--color-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {t('login.forgotPassword')}
          </button>
        </div>

        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            disabled={isDisabled}
            value={values.password}
            onChange={onFieldChange('password')}
            onBlur={onFieldBlur('password')}
            placeholder={t('login.passwordPlaceholder')}
            aria-invalid={Boolean(passwordErrorText)}
            aria-describedby={passwordErrorText ? passwordErrorId : undefined}
            className={`min-h-[46px] w-full rounded-xl border bg-[var(--color-background-secondary)] py-2.5 ps-4 pe-20 text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 disabled:cursor-not-allowed disabled:opacity-60 ${
              passwordErrorText
                ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
                : 'border-[var(--color-border)] hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)]'
            }`}
          />

          <button
            type="button"
            onClick={onTogglePassword}
            disabled={isDisabled}
            aria-label={showPassword ? t('login.hidePasswordAria') : t('login.showPasswordAria')}
            aria-pressed={showPassword}
            className="absolute end-2 top-1/2 inline-flex min-h-[36px] -translate-y-1/2 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{showPassword ? t('login.hidePassword') : t('login.showPassword')}</span>
          </button>
        </div>

        {passwordErrorText && (
          <p
            id={passwordErrorId}
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{passwordErrorText}</span>
          </p>
        )}
      </div>

      {/* Remember me */}
      <div className="flex items-center">
        <label
          htmlFor="login-remember"
          className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[var(--color-text-secondary)] select-none"
        >
          <input
            id="login-remember"
            name="rememberMe"
            type="checkbox"
            checked={values.rememberMe}
            onChange={onFieldChange('rememberMe')}
            disabled={isDisabled}
            className="h-4 w-4 rounded border-[var(--color-border)] text-[var(--color-primary-text)] accent-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-focus-ring)] focus:ring-offset-1 cursor-pointer"
          />
          <span>{t('login.rememberMe')}</span>
        </label>
      </div>

      {/* Primary CTA using Meshwari shared Button */}
      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={isDisabled}
        aria-busy={isSubmitting}
        className="w-full text-[15px] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
      >
        {isSubmitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        <span>{isSubmitting ? t('login.submitLoading') : t('login.submitIdle')}</span>
      </Button>
    </form>
  );
}

export default LoginForm;
