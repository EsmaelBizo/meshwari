import { ArrowLeft, Compass, Home, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/ui/button';
import StatusDot from '../../components/ui/status-dot';
import { ROUTES } from '../../constants/route-name';

export function NotFoundPage() {
  const { t } = useTranslation('common');

  return (
    <section className="mx-auto flex min-h-[calc(100vh-180px)] max-w-[720px] flex-col items-center justify-center px-4 py-12 text-center sm:px-8">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] shadow-xs">
        <StatusDot size="sm" />
        <span>
          <span className="msw-num">{t('notFound.code')}</span> &middot; {t('notFound.title')}
        </span>
      </div>

      <h1 className="mt-6 msw-display-title text-4xl font-bold leading-[var(--leading-display)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)] sm:text-5xl">
        {t('notFound.title')}
      </h1>

      <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
        {t('notFound.description')}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button to={ROUTES.LANDING} variant="primary" size="md">
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>{t('notFound.backHome')}</span>
        </Button>

        <Button to={ROUTES.CUSTOMER_DASHBOARD} variant="outline" size="md">
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>{t('notFound.customerDashboard')}</span>
        </Button>

        <Button to={ROUTES.ASSISTANT_DASHBOARD} variant="outline" size="md">
          <UserCheck className="h-4 w-4" aria-hidden="true" />
          <span>{t('notFound.assistantDashboard')}</span>
        </Button>
      </div>

      <div className="mt-6">
        <Button to={ROUTES.LOGIN} variant="outline" size="sm">
          <ArrowLeft className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
          <span>{t('nav.logIn')}</span>
        </Button>
      </div>
    </section>
  );
}

export default NotFoundPage;
