import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getDefaultRouteForRole } from '../../../../components/auth/auth-navigation';
import BrandLogo from '../../../../components/shared/brand-logo';
import LanguageSwitcher from '../../../../components/shared/language-switcher';
import ThemeToggle from '../../../../components/shared/theme-toggle';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import { ROUTES } from '../../../../constants/route-name';
import { useLogout } from '../../../../hooks/auth/use-logout';
import { useAuthStore } from '../../../../store/auth-store';

export function AdminUnauthorizedPage() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();

  const workspaceRoute = getDefaultRouteForRole(user?.role);

  const handleSwitchToAdmin = async () => {
    await logoutMutation.mutateAsync();
    navigate(ROUTES.ADMIN_LOGIN, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] flex flex-col">
      <header className="border-b border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <BrandLogo to={workspaceRoute} size="sm" />
          <div className="flex items-center gap-2">
            <LanguageSwitcher size="sm" />
            <ThemeToggle size="sm" />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Card variant="elevated" padding="lg" className="w-full max-w-[460px] text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-error-bg)] text-[var(--color-error)]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <Badge intent="error" size="sm" className="mb-3">
            {t('unauthorized.badge')}
          </Badge>
          <h1 className="font-display text-xl font-bold text-[var(--color-text-primary)]">
            {t('unauthorized.title')}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            {t('unauthorized.description', {
              role: t(`roles.${user?.role || 'USER'}`, {
                defaultValue: user?.role || 'USER',
              }),
            })}
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button variant="primary" size="md" to={workspaceRoute}>
              {t('unauthorized.returnWorkspace')}
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={handleSwitchToAdmin}
              loading={logoutMutation.isPending}
            >
              {t('unauthorized.switchAccount')}
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}

export default AdminUnauthorizedPage;
