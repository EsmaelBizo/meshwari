import { CheckCircle2, Clock, MapPin, Receipt, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../../components/ui/badge';
import Button from '../../../../../components/ui/button';
import Modal from '../../../../../components/ui/modal';
import { formatCurrency } from '../../../../../i18n/formatters';

export function TaskDetailsModal({ booking, isOpen, onClose }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const { taskDetails } = booking;

  const statusLabel = booking.statusKey
    ? t(booking.statusKey)
    : t('common:status.completed');

  const serviceCategory = booking.assistant.serviceCategoryKey
    ? t(`dashboard:${booking.assistant.serviceCategoryKey}`)
    : booking.assistant.serviceCategory;

  const modalTitle = taskDetails.titleKey
    ? t(`dashboard:${taskDetails.titleKey}`)
    : taskDetails.title;

  const pickupLocation = taskDetails.pickupLocationKey
    ? t(`dashboard:${taskDetails.pickupLocationKey}`)
    : taskDetails.pickupLocation;

  const dropoffLocation = taskDetails.dropoffLocationKey
    ? t(`dashboard:${taskDetails.dropoffLocationKey}`)
    : taskDetails.dropoffLocation;

  const timing = taskDetails.timingKey
    ? t(`dashboard:${taskDetails.timingKey}`)
    : taskDetails.timing;

  const notes = taskDetails.notesKey
    ? t(`dashboard:${taskDetails.notesKey}`)
    : taskDetails.notes;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title={modalTitle}
      footer={
        <Button variant="primary" size="md" fullWidth onClick={onClose}>
          {t('dashboard:bookingPayment.taskModal.backToPayment')}
        </Button>
      }
    >
      <div className="space-y-4 text-sm">
        <Badge intent="primary" size="md">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="msw-ltr-isolate">
            {t('dashboard:bookingPayment.taskModal.statusPrefix', {
              status: statusLabel,
              ref: booking.bookingReference,
            })}
          </span>
        </Badge>

        {/* Assistant & rating */}
        <div className="flex items-center justify-between rounded-xl bg-[var(--color-background-secondary)] p-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary-soft)] font-display text-sm font-bold text-[var(--color-primary-text)]">
              {booking.assistant.initials}
            </span>
            <div>
              <p className="font-bold text-[var(--color-text-primary)]">
                {booking.assistant.name}
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">{serviceCategory}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-[var(--color-text-primary)] msw-num">
            <Star
              className="h-3.5 w-3.5 fill-[var(--color-accent)] text-[var(--color-accent)]"
              aria-hidden="true"
            />
            <span>{booking.assistant.rating}</span>
            <span className="font-normal text-[var(--color-text-muted)]">
              ({booking.assistant.completedTasks})
            </span>
          </div>
        </div>

        {/* Locations & timing */}
        <div className="space-y-2.5 rounded-xl border border-[var(--color-divider)] p-4">
          <div className="flex items-start gap-2.5">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <div>
              <p className="msw-eyebrow text-[11px] font-semibold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--color-text-subtle)]">
                {t('dashboard:bookingPayment.taskModal.pickupLabel')}
              </p>
              <p className="text-[var(--color-text-primary)]">{pickupLocation}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]"
              aria-hidden="true"
            />
            <div>
              <p className="msw-eyebrow text-[11px] font-semibold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--color-text-subtle)]">
                {t('dashboard:bookingPayment.taskModal.dropoffLabel')}
              </p>
              <p className="text-[var(--color-text-primary)]">{dropoffLocation}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 border-t border-[var(--color-divider)] pt-2">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
            <p className="text-xs text-[var(--color-text-secondary)]">{timing}</p>
          </div>
        </div>

        {/* Store receipt breakdown */}
        {(taskDetails.purchasedItems?.length > 0 || notes) && (
          <div className="rounded-xl border border-[var(--color-divider)] p-4">
            {taskDetails.purchasedItems?.length > 0 && (
              <>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--color-text-subtle)]">
                  <Receipt
                    className="h-3.5 w-3.5 text-[var(--color-primary-text)]"
                    aria-hidden="true"
                  />
                  <span>{t('dashboard:bookingPayment.taskModal.purchasesHeading')}</span>
                </div>
                <ul className="mt-3 space-y-2">
                  {taskDetails.purchasedItems.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-[var(--color-text-secondary)]">
                        {item.nameKey ? t(`dashboard:${item.nameKey}`) : item.name}
                      </span>
                      <span className="font-semibold tabular-nums text-[var(--color-text-primary)] msw-num">
                        {formatCurrency(item.price, {
                          language: i18n.resolvedLanguage,
                          currency: booking.currency || 'USD',
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {notes && (
              <p
                className={`text-xs text-[var(--color-text-muted)] ${
                  taskDetails.purchasedItems?.length > 0
                    ? 'mt-3 border-t border-[var(--color-divider)] pt-2.5'
                    : ''
                }`}
              >
                {notes}
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

export default TaskDetailsModal;
