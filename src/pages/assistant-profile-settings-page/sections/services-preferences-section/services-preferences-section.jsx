import { Briefcase, MapPin, Package, ShoppingBag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/ui/button';
import SectionCard from '../../components/section-card';
import ToggleSwitch from '../../components/toggle-switch';
import { formatWorkAreaSummary } from '../../data/assistant-profile-data';

const SERVICE_ICONS = {
  'shopping-bag': ShoppingBag,
  package: Package,
};

export function ServicesPreferencesSection({
  services,
  workArea,
  onToggleService,
  onOpenWorkArea,
}) {
  const { t } = useTranslation(['profile', 'common']);
  const workAreaSummary = formatWorkAreaSummary(workArea, t);

  return (
    <SectionCard
      headingId="services-preferences-heading"
      title={t('assistant.services.title')}
      description={t('assistant.services.description')}
      icon={<Briefcase className="h-5 w-5" />}
      iconBgClass="bg-[var(--color-accent-soft)] text-[var(--color-text-primary)]"
    >
      <div className="divide-y divide-[var(--color-divider)]">
        {services.map((service) => {
          const IconComponent = SERVICE_ICONS[service.icon] || Briefcase;
          const serviceTitle = t(service.titleKey);

          return (
            <div
              key={service.id}
              className="flex items-center justify-between gap-4 py-4 first:pt-1"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  aria-hidden="true"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    service.enabled
                      ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                      : 'bg-[var(--color-background-secondary)] text-[var(--color-text-subtle)]'
                  }`}
                >
                  <IconComponent className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {serviceTitle}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {t(service.descriptionKey)}
                  </p>
                </div>
              </div>

              <ToggleSwitch
                id={`service-toggle-${service.id}`}
                checked={service.enabled}
                onChange={() => onToggleService(service.id)}
                label={t('assistant.services.toggleAria', { service: serviceTitle })}
              />
            </div>
          );
        })}

        {/* Work area & availability row */}
        <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
            >
              <MapPin className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                {t('assistant.workArea.title')}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                {t('assistant.workArea.rowDescription')}
              </p>
              <p className="mt-1.5 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-lg bg-[var(--color-background-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-primary)]">
                <span>{workAreaSummary}</span>
                {workArea.primaryZone && (
                  <>
                    <span aria-hidden="true" className="text-[var(--color-border)]">
                      &bull;
                    </span>
                    <span className="text-[var(--color-primary-text)]">{workArea.primaryZone}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onOpenWorkArea}
            className="w-full shrink-0 sm:w-auto"
          >
            {t('common:actions.edit')}
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}

export default ServicesPreferencesSection;
