import { AlertCircle, Check, ChevronDown, MapPin, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatCurrency, formatNumber } from '../../../../i18n/formatters';
import { countShoppingItems } from '../../data/create-request-data';

export function ShoppingDetailsSection({
  values,
  errors,
  isComplete,
  categories = [],
  categoriesLoading = false,
  isShoppingCategory = false,
  isPickupCategory = false,
  savedAddress = '',
  onChange,
  onBlur,
  onFillSampleList,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const itemCount = countShoppingItems(values.itemsList);
  const formattedItemCount = formatNumber(itemCount, { language: i18n.language });

  const sectionTitle = isShoppingCategory
    ? t('createRequest.shopping.title')
    : t('createRequest.taskDetails.title', {
        defaultValue: 'Task details',
      });
  const sectionSubtitle = isShoppingCategory
    ? t('createRequest.shopping.subtitle')
    : t('createRequest.taskDetails.subtitle', {
        defaultValue: 'Choose the service and share clear instructions for your assistant.',
      });

  const descriptionLabel = isShoppingCategory
    ? t('createRequest.shopping.itemsLabel')
    : t('createRequest.taskDetails.descriptionLabel', {
        defaultValue: 'What do you need help with?',
      });
  const descriptionPlaceholder = isShoppingCategory
    ? t('createRequest.shopping.itemsPlaceholder')
    : t('createRequest.taskDetails.descriptionPlaceholder', {
        defaultValue:
          'Describe the task, key stops, or specific items/documents your assistant should handle.',
      });
  const descriptionHint = isShoppingCategory
    ? t('createRequest.shopping.itemsHint')
    : t('createRequest.taskDetails.descriptionHint', {
        defaultValue: 'Clear details help your assistant accept faster and estimate timing accurately.',
      });

  return (
    <section
      aria-labelledby="section-shopping-details-title"
      className="rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-xs)]"
    >
      {/* Section Header */}
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 inline-flex h-6 min-w-[34px] shrink-0 items-center justify-center rounded-md px-2 text-xs font-bold tracking-wide transition-colors ${
            isComplete
              ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
              : 'bg-[var(--meshwari-surface)] text-[var(--color-text-secondary)]'
          }`}
          aria-hidden="true"
        >
          {isComplete ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : '01'}
        </span>
        <div>
          <h2
            id="section-shopping-details-title"
            className="font-display text-lg font-bold tracking-[-0.01em] text-[var(--color-text-primary)]"
          >
            {sectionTitle}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            {sectionSubtitle}
          </p>
        </div>
      </div>

      {/* Service / Category selector */}
      <div className="mt-5">
        <label
          htmlFor="create-request-categoryId"
          className="block text-sm font-semibold text-[var(--color-text-primary)]"
        >
          {t('createRequest.taskDetails.categoryLabel', {
            defaultValue: 'Service category',
          })}{' '}
          <span className="text-[var(--meshwari-error)]" aria-hidden="true">
            *
          </span>
        </label>
        <div className="relative mt-2">
          <select
            id="create-request-categoryId"
            name="categoryId"
            required
            disabled={categoriesLoading || categories.length === 0}
            value={values.categoryId}
            onChange={(event) => onChange('categoryId', event.target.value)}
            onBlur={() => onBlur('categoryId')}
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={
              errors.categoryId ? 'create-request-categoryId-error' : undefined
            }
            className={`block h-11 w-full appearance-none rounded-xl border bg-[var(--color-surface)] ps-3.5 pe-10 text-sm text-[var(--color-text-primary)] transition-colors focus:outline-none focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.categoryId
                ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
                : 'border-[var(--meshwari-border-subtle)] hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/15'
            }`}
          >
            {categories.length === 0 ? (
              <option value="">
                {categoriesLoading
                  ? t('common:states.loading', { defaultValue: 'Loading...' })
                  : t('createRequest.taskDetails.noCategories', {
                      defaultValue: 'No active services available',
                    })}
              </option>
            ) : (
              categories.map((cat) => {
                const rateLabel = Number.isFinite(cat.hourlyRate)
                  ? ` — ${formatCurrency(cat.hourlyRate, {
                      language: i18n.language,
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 2,
                    })}/${t('createRequest.taskDetails.hourShort', { defaultValue: 'hr' })}`
                  : '';
                return (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                    {rateLabel}
                  </option>
                );
              })
            )}
          </select>
          <ChevronDown
            className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
        </div>
        {errors.categoryId && (
          <p
            id="create-request-categoryId-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--meshwari-error)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.categoryId}
          </p>
        )}
      </div>

      {/* Task description / shopping list textarea */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="create-request-itemsList"
            className="text-sm font-semibold text-[var(--color-text-primary)]"
          >
            {descriptionLabel}{' '}
            <span className="text-[var(--meshwari-error)]" aria-hidden="true">
              *
            </span>
          </label>

          {isShoppingCategory &&
            (itemCount > 0 ? (
              <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary-text)]">
                {itemCount === 1
                  ? t('createRequest.shopping.itemsCountSingular', {
                      count: formattedItemCount,
                    })
                  : t('createRequest.shopping.itemsCount', {
                      count: formattedItemCount,
                    })}
              </span>
            ) : (
              <button
                type="button"
                onClick={onFillSampleList}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {t('createRequest.shopping.fillSampleList')}
              </button>
            ))}
        </div>

        <textarea
          id="create-request-itemsList"
          name="itemsList"
          rows={5}
          required
          value={values.itemsList}
          onChange={(event) => onChange('itemsList', event.target.value)}
          onBlur={() => onBlur('itemsList')}
          placeholder={descriptionPlaceholder}
          aria-invalid={Boolean(errors.itemsList)}
          aria-describedby={
            errors.itemsList
              ? 'create-request-itemsList-error create-request-itemsList-hint'
              : 'create-request-itemsList-hint'
          }
          className={`mt-2 block w-full resize-y rounded-xl border bg-[var(--color-surface)] px-3.5 py-3 text-sm leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:outline-none focus:ring-2 ${
            errors.itemsList
              ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
              : 'border-[var(--meshwari-border-subtle)] hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/15'
          }`}
        />

        {errors.itemsList && (
          <p
            id="create-request-itemsList-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--meshwari-error)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.itemsList}
          </p>
        )}

        <p
          id="create-request-itemsList-hint"
          className="mt-1.5 text-xs text-[var(--color-text-muted)]"
        >
          {descriptionHint}
        </p>
      </div>

      {/* Addresses & optional store / pickup location */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {(isShoppingCategory || !isPickupCategory) && (
          <div>
            <label
              htmlFor="create-request-preferredStore"
              className="block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {isShoppingCategory
                ? t('createRequest.shopping.preferredStore')
                : t('createRequest.taskDetails.preferredLocation', {
                    defaultValue: 'Preferred place or store',
                  })}{' '}
              <span className="font-normal text-[var(--color-text-muted)]">
                {t('createRequest.shopping.optional')}
              </span>
            </label>
            <input
              id="create-request-preferredStore"
              name="preferredStore"
              type="text"
              value={values.preferredStore}
              onChange={(event) => onChange('preferredStore', event.target.value)}
              placeholder={
                isShoppingCategory
                  ? t('createRequest.shopping.preferredStorePlaceholder')
                  : t('createRequest.taskDetails.preferredLocationPlaceholder', {
                      defaultValue: 'e.g. nearest branch or specific office',
                    })
              }
              className="mt-2 block h-11 w-full rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/15"
            />
          </div>
        )}

        {(isPickupCategory || !isShoppingCategory) && (
          <div>
            <label
              htmlFor="create-request-pickupAddress"
              className="block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {t('createRequest.taskDetails.pickupAddress', {
                defaultValue: 'Pickup address',
              })}{' '}
              <span className="font-normal text-[var(--color-text-muted)]">
                {t('createRequest.shopping.optional')}
              </span>
            </label>
            <input
              id="create-request-pickupAddress"
              name="pickupAddress"
              type="text"
              value={values.pickupAddress}
              onChange={(event) => onChange('pickupAddress', event.target.value)}
              placeholder={t('createRequest.taskDetails.pickupAddressPlaceholder', {
                defaultValue: 'Where should the assistant pick up from?',
              })}
              className="mt-2 block h-11 w-full rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/15"
            />
          </div>
        )}

        <div className={!isShoppingCategory && !isPickupCategory ? 'sm:col-span-2' : ''}>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="create-request-deliveryAddress"
              className="block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {isShoppingCategory || isPickupCategory
                ? t('createRequest.shopping.deliveryAddress')
                : t('createRequest.taskDetails.taskAddress', {
                    defaultValue: 'Delivery / destination address',
                  })}{' '}
              <span className="text-[var(--meshwari-error)]" aria-hidden="true">
                *
              </span>
            </label>
            {!values.deliveryAddress && Boolean(savedAddress) && (
              <button
                type="button"
                onClick={() => {
                  onChange('deliveryAddress', savedAddress);
                  onBlur('deliveryAddress');
                }}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {t('createRequest.shopping.useSaved')}
              </button>
            )}
          </div>
          <input
            id="create-request-deliveryAddress"
            name="deliveryAddress"
            type="text"
            required
            autoComplete="street-address"
            value={values.deliveryAddress}
            onChange={(event) => onChange('deliveryAddress', event.target.value)}
            onBlur={() => onBlur('deliveryAddress')}
            placeholder={t('createRequest.shopping.deliveryAddressPlaceholder')}
            aria-invalid={Boolean(errors.deliveryAddress)}
            aria-describedby={
              errors.deliveryAddress
                ? 'create-request-deliveryAddress-error'
                : undefined
            }
            className={`mt-2 block h-11 w-full rounded-xl border bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:outline-none focus:ring-2 ${
              errors.deliveryAddress
                ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
                : 'border-[var(--meshwari-border-subtle)] hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/15'
            }`}
          />
          {errors.deliveryAddress && (
            <p
              id="create-request-deliveryAddress-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--meshwari-error)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.deliveryAddress}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ShoppingDetailsSection;
