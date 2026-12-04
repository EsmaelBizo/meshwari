import { AlertCircle, ReceiptText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import EmptyState from '../../../../components/ui/empty-state';
import MascotLoader from '../../../../components/shared/mascot-loader/mascot-loader';

export function PaymentCompleteLoadingState() {
  const { t } = useTranslation('dashboard');

  return (
    <div className="space-y-6">
      <MascotLoader
        isLoading
        size="large"
        message={t('paymentComplete.states.loadingAria')}
        className="py-4"
      />
      <div
        aria-hidden="true"
        className="space-y-6 animate-pulse"
      >
      <div className="h-20 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-primary-soft)]/60" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
        <Card padding="lg" className="space-y-5 lg:col-span-7 xl:col-span-8">
          <div className="h-6 w-2/3 rounded-lg bg-[var(--color-surface-muted)]" />
          <div className="h-4 w-1/2 rounded-lg bg-[var(--color-background-secondary)]" />
          <div className="h-16 rounded-xl bg-[var(--color-background-secondary)]" />
          <div className="grid max-w-sm grid-cols-5 gap-2.5">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="h-12 rounded-xl bg-[var(--color-background-secondary)]" />
            ))}
          </div>
          <div className="h-28 rounded-xl bg-[var(--color-background-secondary)]" />
          <div className="h-12 w-40 rounded-xl bg-[var(--color-surface-muted)]" />
        </Card>
        <Card padding="lg" className="space-y-4 lg:col-span-5 xl:col-span-4">
          <div className="h-6 w-1/2 rounded-lg bg-[var(--color-surface-muted)]" />
          <div className="h-4 w-full rounded bg-[var(--color-background-secondary)]" />
          <div className="h-4 w-full rounded bg-[var(--color-background-secondary)]" />
          <div className="h-4 w-full rounded bg-[var(--color-background-secondary)]" />
          <div className="my-4 border-t border-[var(--color-divider)]" />
          <div className="h-10 w-full rounded-xl bg-[var(--color-surface-muted)]" />
        </Card>
      </div>
      </div>
    </div>
  );
}

export function PaymentCompleteErrorState({ message, onRetry }) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <Card
      as="section"
      padding="lg"
      role="alert"
      className="text-center"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-error-bg)] text-[var(--color-error)]">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 msw-card-title">
        {t('dashboard:paymentComplete.states.errorTitle')}
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--color-text-muted)]">
        {message || t('dashboard:paymentComplete.states.errorFallback')}
      </p>
      {typeof onRetry === 'function' && (
        <div className="mt-5">
          <Button variant="primary" size="sm" onClick={onRetry}>
            {t('common:actions.tryAgain')}
          </Button>
        </div>
      )}
    </Card>
  );
}

export function PaymentCompleteEmptyState({ onNavigate }) {
  const { t } = useTranslation('dashboard');

  return (
    <EmptyState
      icon={ReceiptText}
      title={t('paymentComplete.states.emptyTitle')}
      description={t('paymentComplete.states.emptyDescription')}
      action={
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigate?.('my-booking')}
        >
          {t('paymentComplete.states.backToBookings')}
        </Button>
      }
    />
  );
}
