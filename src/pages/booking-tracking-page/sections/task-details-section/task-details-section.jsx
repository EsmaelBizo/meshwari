import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Calendar,
  Clock,
  FileText,
  MapPin,
  Pencil,
  ShoppingBag,
  Store,
} from 'lucide-react';
import Button from '../../../../components/ui/button';
import { formatDate, formatNumber } from '../../../../i18n/formatters';

/**
 * Displays confirmed task details: summary header, 2x2 schedule/location grid,
 * shopping list items, and editable task notes callout.
 */
export function TaskDetailsSection({ booking, onUpdateNotes }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const displayedNotes = booking.hasCustomNotes
    ? booking.notes
    : t('bookingTracking.details.defaultNotes', { defaultValue: booking.notes });
  const [draftNotes, setDraftNotes] = useState(displayedNotes);

  const formattedScheduledDate = booking.schedule?.date
    ? formatDate(booking.schedule.date, { language })
    : '—';
  const formattedCreatedDate = booking.createdAt
    ? formatDate(booking.createdAt, { language })
    : '—';

  const infoCards = [
    {
      id: 'scheduled',
      icon: Calendar,
      label: t('bookingTracking.details.cards.scheduled.label'),
      value: formattedScheduledDate,
      subtext: t('bookingTracking.details.cards.scheduled.subtext', {
        time: booking.schedule.preferredTime,
      }),
    },
    {
      id: 'duration',
      icon: Clock,
      label: t('bookingTracking.details.cards.duration.label'),
      value: t('bookingTracking.details.cards.duration.value', {
        defaultValue: booking.schedule.duration,
      }),
      subtext: t('bookingTracking.details.cards.duration.subtext', {
        defaultValue: booking.schedule.durationNote,
      }),
    },
    {
      id: 'address',
      icon: MapPin,
      label: t('bookingTracking.details.cards.address.label'),
      value: t('bookingTracking.details.cards.address.value', {
        defaultValue: booking.location.deliveryAddress,
      }),
      subtext: t('bookingTracking.details.cards.address.subtext', {
        defaultValue: booking.location.deliveryNote,
      }),
    },
    {
      id: 'store',
      icon: Store,
      label: t('bookingTracking.details.cards.store.label'),
      value: t('bookingTracking.details.cards.store.value', {
        defaultValue: booking.location.storePreference,
      }),
      subtext: t('bookingTracking.details.cards.store.subtext', {
        defaultValue: booking.location.storeNote,
      }),
    },
  ];

  const handleSaveNotes = (event) => {
    event.preventDefault();
    if (!draftNotes.trim()) return;
    onUpdateNotes?.(draftNotes);
    setIsEditingNotes(false);
  };

  const handleCancelEdit = () => {
    setDraftNotes(displayedNotes);
    setIsEditingNotes(false);
  };

  return (
    <section
      aria-labelledby="task-details-heading"
      className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="task-details-heading"
            className="font-display text-lg font-semibold text-[var(--color-text-primary)]"
          >
            {t('bookingTracking.details.heading')}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            {t('bookingTracking.details.subtitle')}
          </p>
        </div>

        <span className="inline-flex items-center rounded-full border border-[var(--color-divider)] bg-[var(--color-background)] px-3 py-1 text-xs font-semibold text-[var(--color-text-primary)]">
          {t('bookingTracking.details.serviceCategory', {
            defaultValue: booking.serviceCategory,
          })}
        </span>
      </div>

      {/* Task headline row */}
      <div className="mt-5 flex items-center gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold text-[var(--color-text-primary)] sm:text-xl">
            {t('bookingTracking.details.taskTitle', {
              defaultValue: booking.title,
            })}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)] sm:text-sm">
            <span dir="ltr" className="msw-ltr-isolate">
              {booking.reference}
            </span>{' '}
            ·{' '}
            {t('bookingTracking.details.createdLabel', {
              date: formattedCreatedDate,
            })}
          </p>
        </div>
      </div>

      {/* 2x2 Info Cards Grid */}
      <dl className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {infoCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <div
              key={card.id}
              className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)]/60 p-4 transition-colors hover:border-[var(--color-border)]"
            >
              <dt className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-muted)]">
                <IconComponent
                  className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                  aria-hidden="true"
                />
                <span>{card.label}</span>
              </dt>
              <dd className="mt-2 font-display text-[15px] font-bold text-[var(--color-text-primary)]">
                {card.value}
              </dd>
              <dd className="mt-0.5 text-xs text-[var(--color-text-subtle)]">{card.subtext}</dd>
            </div>
          );
        })}
      </dl>

      {/* Shopping List */}
      <div className="mt-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
            {t('bookingTracking.details.shoppingListTitle')}
          </h3>
          <span className="text-xs font-medium text-[var(--color-text-subtle)]">
            {t('bookingTracking.details.itemCount', {
              count: booking.shoppingList.length,
            })}
          </span>
        </div>

        <ul className="mt-3 divide-y divide-[var(--color-divider)] rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)]/40 px-4">
          {booking.shoppingList.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 py-2.5 text-sm text-[var(--color-text-primary)]"
            >
              <span className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
                </span>
                <span className="font-medium">
                  {t(`bookingTracking.details.shoppingItems.${item.id}`, {
                    defaultValue: item.name,
                  })}
                </span>
              </span>
              <span
                dir="ltr"
                className="shrink-0 rounded-md bg-[var(--color-background-secondary)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--color-text-secondary)] msw-ltr-isolate"
              >
                × {formatNumber(item.quantity, { language })}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Task Notes Callout */}
      <div className="mt-5 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]/80 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft-hover)] text-[var(--color-primary-text)]">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                {t('bookingTracking.details.taskNotesTitle')}
              </p>
              {!isEditingNotes && (
                <p className="mt-0.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {displayedNotes}
                </p>
              )}
            </div>
          </div>

          {!isEditingNotes && (
            <button
              type="button"
              onClick={() => {
                setDraftNotes(displayedNotes);
                setIsEditingNotes(true);
              }}
              aria-label={t('bookingTracking.details.editNotesAria')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('bookingTracking.details.edit')}</span>
            </button>
          )}
        </div>

        {isEditingNotes && (
          <form onSubmit={handleSaveNotes} className="mt-3 ps-0 sm:ps-11">
            <label htmlFor="task-notes-input" className="sr-only">
              {t('bookingTracking.details.updateNotesLabel')}
            </label>
            <textarea
              id="task-notes-input"
              rows={3}
              value={draftNotes}
              onChange={(event) => setDraftNotes(event.target.value)}
              className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
            />
            <div className="mt-2.5 flex flex-wrap justify-end gap-2">
              <Button variant="outline" size="sm" onClick={handleCancelEdit}>
                {t('bookingTracking.details.cancel')}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!draftNotes.trim()}
              >
                {t('bookingTracking.details.saveNote')}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default TaskDetailsSection;
