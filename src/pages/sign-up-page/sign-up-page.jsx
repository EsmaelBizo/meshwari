import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '../../constants/route-name';
import AuthFooter from '../../components/shared/auth-footer';
import AuthHeader from './components/auth-header';
import LegalModal from './components/legal-modal';
import SignUpForm from './components/sign-up-form';
import SocialAuthButtons from './components/social-auth-buttons';
import { useSignUpForm } from './hooks/use-sign-up-form';

/**
 * Meshwari Client Sign Up page (standalone authentication interface).
 *
 * Layout note: Intentionally does not wrap in PublicLayout because the design
 * represents a distraction-free authentication screen with its own minimal
 * brand header and legal footer rather than the full marketing navbar/footer.
 */
export function SignUpPage({ onValidSubmit, onNavigateToLogin, onSocialAuth } = {}) {
  const { t } = useTranslation(['auth', 'common']);
  const [activeLegalKey, setActiveLegalKey] = useState(null);

  const {
    values,
    errors,
    passwordStatus,
    isSubmitting,
    feedback,
    handleChange,
    handleBlur,
    handleSubmit,
    showNotice,
    dismissFeedback,
  } = useSignUpForm({ onValidSubmit });

  const handleSocialProvider = (provider) => {
    if (typeof onSocialAuth === 'function') {
      onSocialAuth(provider.id);
      return;
    }

    showNotice(
      'signup.feedback.socialNotConnectedTitle',
      'signup.feedback.socialNotConnectedMessage',
      { providerKey: provider.nameKey }
    );
  };

  const handleLoginClick = (event) => {
    if (typeof onNavigateToLogin === 'function') {
      event.preventDefault();
      onNavigateToLogin();
      return;
    }

    event.preventDefault();
    showNotice(
      'signup.feedback.loginRouteNotConnectedTitle',
      'signup.feedback.loginRouteNotConnectedMessage',
      { route: ROUTES.LOGIN }
    );
  };

  const rawLegalDoc = activeLegalKey
    ? t(`auth:legal.signupDocuments.${activeLegalKey}`, { returnObjects: true })
    : null;
  const activeLegalDoc =
    rawLegalDoc && typeof rawLegalDoc === 'object' && Array.isArray(rawLegalDoc.sections)
      ? rawLegalDoc
      : null;

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {/* Subtle brand-tinted ambient wash using official Deep Teal token */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[340px] bg-[radial-gradient(ellipse_75%_65%_at_50%_-10%,rgba(0,109,103,0.07),transparent_72%)]"
      />

      <AuthHeader />

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-5 sm:px-6 sm:py-7">
        <section
          aria-labelledby="signup-page-heading"
          className="meshwari-rise-in w-full max-w-[440px] rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-5 shadow-[0_4px_16px_-2px_rgba(24,46,44,0.04),0_20px_45px_-12px_rgba(0,109,103,0.08)] sm:rounded-[28px] sm:p-8"
        >
          <header className="mb-6">
            <h1
              id="signup-page-heading"
              className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)] sm:text-[26px]"
            >
              {t('auth:signup.heading')}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-muted)]">
              {t('auth:signup.subtitle')}
            </p>
          </header>

          <SignUpForm
            values={values}
            errors={errors}
            passwordStatus={passwordStatus}
            isSubmitting={isSubmitting}
            feedback={feedback}
            onChange={handleChange}
            onBlur={handleBlur}
            onSubmit={handleSubmit}
            onDismissFeedback={dismissFeedback}
          />

          <SocialAuthButtons
            onSelectProvider={handleSocialProvider}
            disabled={isSubmitting}
          />

          <div className="mt-6 space-y-3 text-center">
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('auth:signup.alreadyHaveAccount')}{' '}
              <a
                href={ROUTES.LOGIN}
                onClick={handleLoginClick}
                className="font-semibold text-[var(--color-primary-text)] underline-offset-4 transition-colors hover:text-[var(--color-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 rounded"
              >
                {t('auth:signup.logInAction')}
              </a>
            </p>

            <p className="mx-auto max-w-[320px] text-xs leading-relaxed text-[var(--color-text-muted)]">
              {t('auth:signup.termsPrefix')}{' '}
              <button
                type="button"
                onClick={() => setActiveLegalKey('terms')}
                className="font-medium text-[var(--color-primary-text)] underline-offset-4 transition-colors hover:text-[var(--color-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 rounded cursor-pointer"
              >
                {t('auth:signup.termsLink')}
              </button>
              .
            </p>
          </div>
        </section>
      </main>

      <AuthFooter onOpenLegal={setActiveLegalKey} />

      <LegalModal
        documentData={activeLegalDoc}
        onClose={() => setActiveLegalKey(null)}
      />
    </div>
  );
}

export default SignUpPage;
