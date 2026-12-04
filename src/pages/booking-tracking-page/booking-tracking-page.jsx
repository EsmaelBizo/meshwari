import { useTranslation } from 'react-i18next';
import Reveal from '../../components/shared/reveal';
import AssistantProfileModal from './components/assistant-profile-modal';
import BookingTrackingHeader from './components/booking-tracking-header';
import SupportRequestModal from './components/support-request-modal';
import { useBookingTracking } from './hooks/use-booking-tracking';
import BookingSidebarSection from './sections/booking-sidebar-section/booking-sidebar-section';
import LatestUpdatesSection from './sections/latest-updates-section/latest-updates-section';
import TaskDetailsSection from './sections/task-details-section/task-details-section';
import TaskProgressSection from './sections/task-progress-section/task-progress-section';

/**
 * BookingTrackingPage
 *
 * Customer-facing live tracking view for a confirmed, in-progress Meshwari booking.
 * Pass `showHeader={false}` when rendering inside a shared CustomerLayout to avoid
 * duplicating global navigation.
 */
export function BookingTrackingPage({ showHeader = true, initialBooking }) {
  const { t } = useTranslation(['dashboard', 'common']);
  const {
    booking,
    isCheckingUpdates,
    lastCheckedLabel,
    updateFeedback,
    copiedReference,
    notifications,
    unreadCount,
    isAssistantModalOpen,
    isSupportModalOpen,
    setIsAssistantModalOpen,
    setIsSupportModalOpen,
    handleCheckForUpdates,
    handleUpdateNotes,
    handleCopyReference,
    markAllNotificationsRead,
  } = useBookingTracking(initialBooking);

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showHeader && (
        <BookingTrackingHeader
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkAllRead={markAllNotificationsRead}
          onOpenSupport={() => setIsSupportModalOpen(true)}
        />
      )}

      <main className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        {/* Page Heading */}
        <header className="mb-6 sm:mb-8">
          <h1 className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)] sm:text-3xl lg:text-[34px]">
            {t('bookingTracking.page.title')}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)] sm:text-base">
            {t('bookingTracking.page.subtitle')}
          </p>
        </header>

        {/* Two-column layout on desktop (matching Figma proportions), stacked on mobile/tablet */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Primary Start Column */}
          <div className="space-y-6">
            <Reveal delay={0}>
              <TaskProgressSection booking={booking} />
            </Reveal>

            <Reveal delay={1}>
              <TaskDetailsSection
                booking={booking}
                onUpdateNotes={handleUpdateNotes}
              />
            </Reveal>

            <Reveal delay={2}>
              <LatestUpdatesSection
                updates={booking.updates}
                isCheckingUpdates={isCheckingUpdates}
                lastCheckedLabel={lastCheckedLabel}
                updateFeedback={updateFeedback}
                onCheckForUpdates={handleCheckForUpdates}
              />
            </Reveal>
          </div>

          {/* Secondary End Sidebar */}
          <Reveal delay={1} className="lg:sticky lg:top-24">
            <BookingSidebarSection
              booking={booking}
              copiedReference={copiedReference}
              onCopyReference={handleCopyReference}
              onViewAssistantProfile={() => setIsAssistantModalOpen(true)}
              onOpenSupport={() => setIsSupportModalOpen(true)}
            />
          </Reveal>
        </div>
      </main>

      {/* Page-local Modals */}
      <AssistantProfileModal
        isOpen={isAssistantModalOpen}
        onClose={() => setIsAssistantModalOpen(false)}
        assistant={booking.assistant}
      />

      <SupportRequestModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        bookingReference={booking.reference}
      />
    </div>
  );
}

export default BookingTrackingPage;
