import { useTranslation } from 'react-i18next';
import AssistantCard from './components/assistant-card';
import BookingSummaryCard from './components/booking-summary-card';
import TaskSupportCard from './components/task-support-card';

/**
 * Composes the end sidebar column on desktop (lg+) and a balanced
 * responsive grid on tablet (md) / single-column stack on mobile.
 */
export function BookingSidebarSection({
  booking,
  copiedReference,
  onCopyReference,
  onViewAssistantProfile,
  onOpenChat,
  onOpenSupport,
}) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <aside
      aria-label={t('bookingTracking.sidebar.ariaLabel')}
      className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-1"
    >
      <AssistantCard
        assistant={booking.assistant}
        onViewProfile={onViewAssistantProfile}
        onOpenChat={onOpenChat}
      />

      <BookingSummaryCard
        booking={booking}
        copiedReference={copiedReference}
        onCopyReference={onCopyReference}
      />

      <div className="md:col-span-2 lg:col-span-1">
        <TaskSupportCard onOpenSupport={onOpenSupport} />
      </div>
    </aside>
  );
}

export default BookingSidebarSection;
