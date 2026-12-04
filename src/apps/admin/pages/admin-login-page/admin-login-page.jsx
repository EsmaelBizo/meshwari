import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../../components/shared/brand-logo';
import LanguageSwitcher from '../../../../components/shared/language-switcher';
import ThemeToggle from '../../../../components/shared/theme-toggle';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import { ROUTES } from '../../../../constants/route-name';
import { useLogin } from '../../../../hooks/auth/use-login';
import { getLocalizedApiErrorMessage } from '../../../../services/api/error-handler';
import { useAuthStore } from '../../../../store/auth-store';

export function AdminLoginPage() {
  const { t } = useTranslation(['admin', 'common']);
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();
  const clearSession = useAuthStore((state) => state.clearSession);

  const [values, setValues] = useState({
    phone: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState(
    location.state?.sessionExpired ? t('admin:login.sessionExpired') : ''
  );

  const validate = () => {
    const next = {};
    const phone = values.phone.trim();
    if (!phone) {
      next.phone = t('admin:login.validation.phoneRequired');
    } else if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
      next.phone = t('admin:login.validation.phoneInvalid');
    }
    if (!values.password) {
      next.password = t('admin:login.validation.passwordRequired');
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!validate()) return;

    try {
      const result = await loginMutation.mutateAsync({
        phone: values.phone,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      const loggedInRole = result?.data?.user?.role;
      if (loggedInRole !== 'ADMIN') {
        clearSession();
        setFormError(t('admin:login.nonAdminError'));
        return;
      }

      const from = location.state?.from;
      const target =
        typeof from === 'string' && from.startsWith(ROUTES.ADMIN_ROOT)
          ? from
          : ROUTES.ADMIN_OVERVIEW;
      navigate(target, { replace: true });
    } catch (error) {
      setFormError(
        getLocalizedApiErrorMessage(error, t, {
          401: 'admin:login.invalidCredentials',
        })
      );
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] flex flex-col">
      <header className="border-b border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <BrandLogo to={ROUTES.LANDING} size="sm" />
          <div className="flex items-center gap-2">
            <LanguageSwitcher size="sm" />
            <ThemeToggle size="sm" />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Card variant="elevated" padding="lg" className="w-full max-w-[440px]">
          <div className="mb-6 space-y-2">
            <Badge intent="primary" size="sm">
              <Shield className="h-3 w-3" aria-hidden="true" />
              {t('admin:login.badge')}
            </Badge>
            <h1 className="font-display text-2xl font-bold tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
              {t('admin:login.title')}
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--color-text-muted)]">
              {t('admin:login.subtitle')}
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-error)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-phone"
                className="mb-1.5 block text-xs font-semibold text-[var(--color-primary-text)]"
              >
                {t('admin:login.phoneLabel')}
              </label>
              <input
                id="admin-login-phone"
                type="tel"
                dir="ltr"
                autoComplete="tel"
                value={values.phone}
                disabled={loginMutation.isPending}
                onChange={(e) => setValues((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder={t('admin:login.phonePlaceholder')}
                className="msw-input min-h-[44px] w-full px-3.5 py-2 text-sm"
              />
              {errors.phone && (
                <p className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="mb-1.5 block text-xs font-semibold text-[var(--color-primary-text)]"
              >
                {t('admin:login.passwordLabel')}
              </label>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={values.password}
                  disabled={loginMutation.isPending}
                  onChange={(e) => setValues((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder={t('admin:login.passwordPlaceholder')}
                  className="msw-input min-h-[44px] w-full py-2 ps-3.5 pe-20 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute end-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {showPassword ? t('admin:login.hidePassword') : t('admin:login.showPassword')}
                  </span>
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.password}
                </p>
              )}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--color-text-secondary)]">
              <input
                type="checkbox"
                checked={values.rememberMe}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, rememberMe: e.target.checked }))
                }
                className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)]"
              />
              <span>{t('admin:login.rememberMe')}</span>
            </label>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {loginMutation.isPending
                  ? t('admin:login.submitLoading')
                  : t('admin:login.submitIdle')}
              </span>
            </Button>
          </form>

          <p className="mt-4 rounded-xl bg-[var(--color-background-secondary)] px-3 py-2.5 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
            {t('admin:login.securityNote')}
          </p>

          <div className="mt-5 border-t border-[var(--color-divider)] pt-4 text-center">
            <Link
              to={ROUTES.LANDING}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary-text)] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5 msw-rtl-flip" aria-hidden="true" />
              <span>{t('admin:login.backToMain')}</span>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}

export default AdminLoginPage;
