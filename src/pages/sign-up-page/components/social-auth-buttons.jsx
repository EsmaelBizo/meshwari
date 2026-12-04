import { useTranslation } from 'react-i18next';
import { SOCIAL_PROVIDERS } from '../data/sign-up-data';

function GoogleMark() {
  return (
    <svg
      className="h-[18px] w-[18px] shrink-0"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16.54 9.205c0-.52-.047-1.02-.133-1.5H9.5v2.84h3.947c-.174.913-.694 1.686-1.474 2.206v1.847h2.38c1.387-1.28 2.187-3.16 2.187-5.393Z"
        fill="#4285F4"
      />
      <path
        d="M9.5 16.371c1.98 0 3.64-.653 4.853-1.773l-2.38-1.847c-.653.44-1.486.707-2.473.707-1.907 0-3.527-1.287-4.107-3.02h-2.44v1.893c1.207 2.394 3.68 4.04 6.547 4.04Z"
        fill="#34A853"
      />
      <path
        d="M5.393 10.431a4.34 4.34 0 0 1-.233-1.393c0-.487.087-.953.233-1.393V5.745h-2.44a7.343 7.343 0 0 0-.786 3.293c0 1.187.286 2.3.786 3.293l2.44-1.9Z"
        fill="#FBBC05"
      />
      <path
        d="M9.5 4.625c1.08 0 2.04.373 2.807 1.093l2.1-2.1C13.133 2.431 11.48 1.705 9.5 1.705c-2.867 0-5.34 1.646-6.547 4.04l2.44 1.893c.58-1.733 2.2-3.013 4.107-3.013Z"
        fill="#EA4335"
      />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg
      className="h-[18px] w-[18px] shrink-0"
      viewBox="0 0 16 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12.702 13.042c-.231.533-.504 1.023-.82 1.474-.431.614-.784 1.04-1.056 1.276-.422.388-.874.586-1.357.598-.348 0-.766-.099-1.254-.3-.488-.199-.938-.298-1.35-.298-.431 0-.893.099-1.388.298-.495.201-.894.305-1.199.316-.409.012-.862-.179-1.357-.573-.347-.286-.722-.738-1.123-1.357-.565-.862-1.005-1.831-1.321-2.907C.159 10.493 0 9.481 0 8.533c0-1.395.358-2.558 1.072-3.487.716-.93 1.625-1.405 2.728-1.425.502 0 1.042.126 1.62.378.579.252.955.384 1.13.395.153 0 .546-.143 1.177-.429.633-.286 1.182-.409 1.647-.369 1.276.102 2.289.604 3.036 1.509-1.106.675-1.648 1.606-1.627 2.792.02.921.363 1.698 1.027 2.333.666.634 1.458.992 2.379 1.073-.226.696-.502 1.392-.83 2.089l-.657-.35ZM9.092 3.315c.011-.737.286-1.433.829-2.088C10.463.573 11.129.164 11.917 0c.02.103.031.205.031.307 0 .737-.297 1.468-.891 2.195-.594.726-1.284 1.146-2.072 1.258-.021-.143-.031-.286-.031-.429l.138-.016Z"
        fill="currentColor"
      />
    </svg>
  );
}

const PROVIDER_ICONS = {
  google: GoogleMark,
  apple: AppleMark,
};

/**
 * Social authentication options ("or continue with" Google / Apple).
 * Triggers a clear frontend-only callback until OAuth is wired in integration.
 */
export function SocialAuthButtons({ onSelectProvider, disabled = false }) {
  const { t } = useTranslation('auth');

  return (
    <div className="mt-5">
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="h-px w-full bg-[var(--color-surface-muted)]"
        />
        <span className="absolute bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text-muted)]">
          {t('signup.dividerText')}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {SOCIAL_PROVIDERS.map((provider) => {
          const Icon = PROVIDER_ICONS[provider.id];
          return (
            <button
              key={provider.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectProvider(provider)}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-[var(--color-text-primary)] shadow-[var(--shadow-xs)] transition-all duration-200 hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-background-secondary)]/70 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {Icon ? <Icon /> : null}
              <span>{t(provider.labelKey)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default SocialAuthButtons;
