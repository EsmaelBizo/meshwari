import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Check, Eye, EyeOff, Loader2, X } from 'lucide-react';
import Button from '../../../components/ui/button';
import { ROUTES } from '../../../constants/route-name';
import PasswordStrengthMeter from './password-strength-meter';

const BASE_INPUT_CLASS =
  'w-full min-h-[48px] rounded-full border bg-[var(--color-surface)] px-4 py-3 text-[15px] text-[var(--meshwari-pine)] placeholder:text-[var(--meshwari-ink-subtle)] transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-65';

function getInputClass(hasError, hasTrailingButton = false) {
  return [
    BASE_INPUT_CLASS,
    hasTrailingButton ? 'pe-12' : '',
    hasError
      ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/30'
      : 'border-[var(--meshwari-border)] hover:border-[var(--meshwari-ink-subtle)] focus:border-[var(--meshwari-teal)] focus:ring-[var(--color-focus-ring)]/15',
  ]
    .filter(Boolean)
    .join(' ');
}

export function RegistrationFormCard({
  values,
  touched,
  errors,
  passwordStrength,
  isSubmitting = false,
  submitFeedback = null,
  onChange,
  onBlur,
  onSubmit,
  onOpenLegal,
  onDismissFeedback,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordsMatch =
    values.password.length >= 8 &&
    values.confirmPassword.length > 0 &&
    values.password === values.confirmPassword;

  return (
    <section
      aria-label={t('registration.form.ariaLabel')}
      className="meshwari-hero-card w-full rounded-[28px] border border-[var(--meshwari-mint)] bg-[var(--color-surface)] p-5 shadow-[0_12px_36px_-18px_rgba(0,60,57,0.14)] sm:rounded-[32px] sm:p-8 lg:p-10"
    >
      <h2 className="msw-section-title text-[1.5rem] font-bold leading-[var(--leading-section-title)] tracking-[var(--tracking-heading)] text-[var(--meshwari-pine)] sm:text-[1.75rem]">
        {t('registration.form.heading')}
      </h2>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        {submitFeedback ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-[var(--color-error-border)] bg-[var(--meshwari-error-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--color-error)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{t(submitFeedback.titleKey)}</p>
              <p className="mt-0.5 opacity-90">
                {submitFeedback.message || t(submitFeedback.messageKey)}
              </p>
            </div>
            {typeof onDismissFeedback === 'function' ? (
              <button
                type="button"
                onClick={onDismissFeedback}
                aria-label={t('registration.feedback.dismissAria')}
                className="cursor-pointer rounded p-0.5 opacity-75 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}

        {/* First & Last Name */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
          <div>
            <label
              htmlFor="assistant-first-name"
              className="mb-1.5 block text-[13px] font-semibold text-[var(--meshwari-pine)] sm:text-sm"
            >
              {t('registration.form.firstNameLabel')}
            </label>
            <input
              id="assistant-first-name"
              name="firstName"
              type="text"
              autoComplete="given-name"
              disabled={isSubmitting}
              placeholder={t('registration.form.firstNamePlaceholder')}
              value={values.firstName}
              onChange={onChange}
              onBlur={onBlur}
              aria-invalid={Boolean(touched.firstName && errors.firstName)}
              aria-describedby={
                touched.firstName && errors.firstName
                  ? 'assistant-first-name-error'
                  : undefined
              }
              className={getInputClass(Boolean(touched.firstName && errors.firstName))}
            />
            {touched.firstName && errors.firstName ? (
              <p
                id="assistant-first-name-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-error)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(errors.firstName)}</span>
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="assistant-last-name"
              className="mb-1.5 block text-[13px] font-semibold text-[var(--meshwari-pine)] sm:text-sm"
            >
              {t('registration.form.lastNameLabel')}
            </label>
            <input
              id="assistant-last-name"
              name="lastName"
              type="text"
              autoComplete="family-name"
              disabled={isSubmitting}
              placeholder={t('registration.form.lastNamePlaceholder')}
              value={values.lastName}
              onChange={onChange}
              onBlur={onBlur}
              aria-invalid={Boolean(touched.lastName && errors.lastName)}
              aria-describedby={
                touched.lastName && errors.lastName
                  ? 'assistant-last-name-error'
                  : undefined
              }
              className={getInputClass(Boolean(touched.lastName && errors.lastName))}
            />
            {touched.lastName && errors.lastName ? (
              <p
                id="assistant-last-name-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-error)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(errors.lastName)}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Mobile number */}
        <div>
          <label
            htmlFor="assistant-mobile"
            className="mb-1.5 block text-[13px] font-semibold text-[var(--meshwari-pine)] sm:text-sm"
          >
            {t('registration.form.mobileLabel')}
          </label>
          <input
            id="assistant-mobile"
            name="mobileNumber"
            type="tel"
            dir="ltr"
            autoComplete="tel"
            inputMode="tel"
            disabled={isSubmitting}
            placeholder={t('registration.form.mobilePlaceholder')}
            value={values.mobileNumber}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={Boolean(touched.mobileNumber && errors.mobileNumber)}
            aria-describedby={
              touched.mobileNumber && errors.mobileNumber
                ? 'assistant-mobile-error assistant-mobile-hint'
                : 'assistant-mobile-hint'
            }
            className={`${getInputClass(
              Boolean(touched.mobileNumber && errors.mobileNumber),
            )} text-start`}
          />
          {touched.mobileNumber && errors.mobileNumber ? (
            <p
              id="assistant-mobile-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-error)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t(errors.mobileNumber)}</span>
            </p>
          ) : null}
          <p
            id="assistant-mobile-hint"
            className="mt-1.5 text-xs text-[var(--meshwari-ink-muted)]"
          >
            {t('registration.form.mobileHint')}
          </p>
        </div>

        {/* Password & Confirm password */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
          <div>
            <label
              htmlFor="assistant-password"
              className="mb-1.5 block text-[13px] font-semibold text-[var(--meshwari-pine)] sm:text-sm"
            >
              {t('registration.form.passwordLabel')}
            </label>
            <div className="relative">
              <input
                id="assistant-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                disabled={isSubmitting}
                placeholder={t('registration.form.passwordPlaceholder')}
                value={values.password}
                onChange={onChange}
                onBlur={onBlur}
                aria-invalid={Boolean(touched.password && errors.password)}
                aria-describedby={
                  touched.password && errors.password
                    ? 'assistant-password-error assistant-password-hint'
                    : 'assistant-password-hint'
                }
                className={getInputClass(
                  Boolean(touched.password && errors.password),
                  true,
                )}
              />
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? t('registration.form.hidePassword')
                    : t('registration.form.showPassword')
                }
                aria-pressed={showPassword}
                className="absolute top-1/2 end-1.5 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--meshwari-ink-muted)] transition-colors hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--meshwari-teal)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {touched.password && errors.password ? (
              <p
                id="assistant-password-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-error)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(errors.password)}</span>
              </p>
            ) : null}

            <p
              id="assistant-password-hint"
              className="mt-1.5 text-xs text-[var(--meshwari-ink-muted)]"
            >
              {t('registration.form.passwordHint')}
            </p>

            <PasswordStrengthMeter
              strength={passwordStrength}
              visible={values.password.length > 0}
            />
          </div>

          <div>
            <label
              htmlFor="assistant-confirm-password"
              className="mb-1.5 block text-[13px] font-semibold text-[var(--meshwari-pine)] sm:text-sm"
            >
              {t('registration.form.confirmPasswordLabel')}
            </label>
            <div className="relative">
              <input
                id="assistant-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                disabled={isSubmitting}
                placeholder={t('registration.form.confirmPasswordPlaceholder')}
                value={values.confirmPassword}
                onChange={onChange}
                onBlur={onBlur}
                aria-invalid={Boolean(
                  touched.confirmPassword && errors.confirmPassword,
                )}
                aria-describedby={
                  touched.confirmPassword && errors.confirmPassword
                    ? 'assistant-confirm-error'
                    : undefined
                }
                className={getInputClass(
                  Boolean(touched.confirmPassword && errors.confirmPassword),
                  true,
                )}
              />
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? t('registration.form.hideConfirmPassword')
                    : t('registration.form.showConfirmPassword')
                }
                aria-pressed={showConfirmPassword}
                className="absolute top-1/2 end-1.5 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--meshwari-ink-muted)] transition-colors hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--meshwari-teal)]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {touched.confirmPassword && errors.confirmPassword ? (
              <p
                id="assistant-confirm-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-error)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(errors.confirmPassword)}</span>
              </p>
            ) : passwordsMatch ? (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[var(--color-primary-text)]">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('registration.form.passwordsMatch')}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Terms and Privacy agreement */}
        <div className="pt-1">
          <label
            htmlFor="assistant-terms"
            className="flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-[var(--meshwari-ink-soft)]"
          >
            <input
              id="assistant-terms"
              name="agreedToTerms"
              type="checkbox"
              disabled={isSubmitting}
              checked={values.agreedToTerms}
              onChange={onChange}
              onBlur={onBlur}
              aria-invalid={Boolean(
                touched.agreedToTerms && errors.agreedToTerms,
              )}
              aria-describedby={
                touched.agreedToTerms && errors.agreedToTerms
                  ? 'assistant-terms-error'
                  : undefined
              }
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[var(--meshwari-border)] accent-[var(--meshwari-teal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--meshwari-teal)]"
            />
            <span>
              {t('registration.form.agreePrefix')}{' '}
              <button
                type="button"
                onClick={() => onOpenLegal('terms')}
                className="cursor-pointer font-semibold text-[var(--color-primary-text)] underline decoration-[var(--meshwari-teal-dark)]/60 underline-offset-2 transition-colors hover:text-[var(--color-primary-text)]"
              >
                {t('registration.form.termsLink')}
              </button>{' '}
              {t('registration.form.agreeAnd')}{' '}
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="cursor-pointer font-semibold text-[var(--color-primary-text)] underline decoration-[var(--meshwari-teal-dark)]/60 underline-offset-2 transition-colors hover:text-[var(--color-primary-text)]"
              >
                {t('registration.form.privacyLink')}
              </button>
              {t('registration.form.agreeSuffix')}
            </span>
          </label>

          {touched.agreedToTerms && errors.agreedToTerms ? (
            <p
              id="assistant-terms-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-error)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t(errors.agreedToTerms)}</span>
            </p>
          ) : null}
        </div>

        {/* Submit button using shared Meshwari Button */}
        <div className="pt-1">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="w-full min-h-[52px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{t('registration.form.submitLoading')}</span>
              </>
            ) : (
              <span>{t('registration.form.submitButton')}</span>
            )}
          </Button>
        </div>
      </form>

      <p className="mt-5 text-center text-[13px] text-[var(--meshwari-ink-muted)]">
        {t('registration.form.alreadyHaveAccount')}{' '}
        <Link
          to={ROUTES.LOGIN}
          className="font-semibold text-[var(--color-primary-text)] underline decoration-[var(--meshwari-teal-dark)]/60 underline-offset-2 transition-colors hover:text-[var(--color-primary-text)]"
        >
          {t('registration.form.logIn')}
        </Link>
      </p>
    </section>
  );
}

export default RegistrationFormCard;
