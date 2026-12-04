import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../components/shared/brand-logo';
import LanguageSwitcher from '../../components/shared/language-switcher';
import ThemeToggle from '../../components/shared/theme-toggle';
import { ROUTES } from '../../constants/route-name';
import AuthFooter from '../../components/shared/auth-footer';
import ForgotPasswordModal from './components/forgot-password-modal';
import LegalNoticeModal from './components/legal-notice-modal';
import LoginForm from './components/login-form';
import { useLoginForm } from './hooks/use-login-form';

export function LoginPage() {
  const { t } = useTranslation(['auth', 'common']);
  const {
    values,
    errors,
    showPassword,
    isSubmitting,
    feedback,
    handleFieldChange,
    handleFieldBlur,
    toggleShowPassword,
    dismissFeedback,
    handleSubmit,
  } = useLoginForm();

  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [activeLegalTopic, setActiveLegalTopic] = useState(null);

  const resolvedFeedbackParams = feedback?.params || undefined;

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {/* Subtle brand-tinted ambient wash preserving Meshwari visual identity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,var(--color-ambient-wash)_0%,transparent_72%)]"
      />

      {/* Minimal auth header */}
      <header className="relative z-10 w-full">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <BrandLogo href={ROUTES.LANDING} />

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher size="sm" />
            <ThemeToggle size="sm" />

            <Link
              to={ROUTES.LANDING}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 msw-rtl-flip" aria-hidden="true" />
              <span className="hidden sm:inline">{t('auth:login.backToHome')}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main centered authentication card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-5 sm:px-6 sm:py-7">
        <section
          aria-labelledby="login-heading"
          className="meshwari-rise-in w-full max-w-[440px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card-elevated)] sm:rounded-[28px] sm:p-9"
        >
          {/* Card heading */}
          <header className="mb-6 sm:mb-7">
            <h1
              id="login-heading"
              className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)] sm:text-[28px]"
            >
              {t('auth:login.heading')}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {t('auth:login.subtitle')}
            </p>
          </header>

          {/* Inline feedback banner (validation summary or API error/status) */}
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              aria-live="polite"
              className={`mb-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
                feedback.type === 'error'
                  ? 'border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error)]'
                  : 'border-[var(--color-primary-border)]/30 bg-[var(--color-primary-soft)] text-[var(--color-text-primary)]'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-error)]"
                  aria-hidden="true"
                />
              ) : (
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                  aria-hidden="true"
                />
              )}

              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {t(`auth:${feedback.titleKey}`, resolvedFeedbackParams)}
                </p>
                <p className="mt-0.5 opacity-90">
                  {t(`auth:${feedback.messageKey}`, resolvedFeedbackParams)}
                </p>
              </div>

              <button
                type="button"
                onClick={dismissFeedback}
                aria-label={t('auth:login.dismissNotification')}
                className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Phone + Password login form */}
          <LoginForm
            values={values}
            errors={errors}
            showPassword={showPassword}
            isSubmitting={isSubmitting}
            isDisabled={isSubmitting}
            onFieldChange={handleFieldChange}
            onFieldBlur={handleFieldBlur}
            onTogglePassword={toggleShowPassword}
            onOpenForgotPassword={() => setIsForgotPasswordOpen(true)}
            onSubmit={handleSubmit}
          />

          {/* Account creation link */}
          <p className="mt-7 text-center text-sm text-[var(--color-text-muted)]">
            {t('auth:login.signupPrompt')}{' '}
            <Link
              to={ROUTES.SIGNUP}
              className="rounded font-semibold text-[var(--color-primary-text)] transition-colors hover:text-[var(--color-primary-text-hover)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"
            >
              {t('auth:login.signupAction')}
            </Link>
          </p>
        </section>
      </main>

      {/* Minimal legal footer */}
      <AuthFooter onOpenLegal={(topicId) => setActiveLegalTopic(topicId)} />

      {/* Local frontend-only dialogs */}
      <ForgotPasswordModal
        isOpen={isForgotPasswordOpen}
        initialEmail=""
        onClose={() => setIsForgotPasswordOpen(false)}
      />

      <LegalNoticeModal
        topicId={activeLegalTopic}
        onClose={() => setActiveLegalTopic(null)}
      />
    </div>
  );
}

export default LoginPage;
