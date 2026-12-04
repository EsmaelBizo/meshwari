import { Link } from 'react-router-dom';
import { ChevronRight, ClipboardList, Layers, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '../../../constants/route-name';

export function AdminOperationsSwitcher({ activeTab }) {
  const { t } = useTranslation('admin');

  const items = [
    {
      id: 'requests',
      to: ROUTES.ADMIN_REQUESTS,
      title: t('nav.requestsBookings'),
      subtitle: t('nav.requestsBookingsDesc'),
      icon: ClipboardList,
      iconBg: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
    },
    {
      id: 'users',
      to: ROUTES.ADMIN_USERS,
      title: t('nav.usersAssistants'),
      subtitle: t('nav.usersAssistantsDesc'),
      icon: Users,
      iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300',
    },
    {
      id: 'categoriesSupport',
      to: ROUTES.ADMIN_CATEGORIES_SUPPORT,
      title: t('nav.categoriesSupport'),
      subtitle: t('nav.categoriesSupportDesc'),
      icon: Layers,
      iconBg: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <Link
            key={item.id}
            to={item.to}
            className={`group flex items-center justify-between gap-3 rounded-2xl border bg-[var(--color-surface)] px-4 py-3.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
              isActive
                ? 'border-[var(--color-primary-border)] shadow-[var(--shadow-sm)] ring-1 ring-[var(--color-primary-border)]/20'
                : 'border-[var(--color-divider)] hover:border-[var(--color-border)] hover:shadow-[var(--shadow-xs)]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${item.iconBg}`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-[var(--color-text-primary)]">
                  {item.title}
                </p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">
                  {item.subtitle}
                </p>
              </div>
            </div>
            <ChevronRight
              className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 msw-rtl-flip"
              aria-hidden="true"
            />
          </Link>
        );
      })}
    </div>
  );
}

export default AdminOperationsSwitcher;
