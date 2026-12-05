import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../components/shared/reveal';
import CustomerTopBar from './components/customer-top-bar';
import MobileRequestBar from './components/mobile-request-bar';
import RequestPreviewModal from './components/request-preview-modal';
import ProfileOverviewSection from './sections/profile-overview-section/profile-overview-section';
import RatingsReviewsSection from './sections/ratings-reviews-section/ratings-reviews-section';
import RequestSidebarSection from './sections/request-sidebar-section/request-sidebar-section';

/**
 * Customer-facing Assistant Profile Page ("Get to know your assistant").
 */
export function AssistantProfilePage({
  assistant = null,
  withHeader = true,
  onRequestAssistant,
  onBack,
  onContactSupport,
}) {
  const { t } = useTranslation(['services', 'common']);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [supportNotice, setSupportNotice] = useState(false);

  if (!assistant) {
    return (
      <div className="msw-container py-16 text-center text-sm text-[var(--color-text-muted)]">
        {t('assistantProfile.unavailable', {
          defaultValue: 'Assistant profile is unavailable.',
        })}
      </div>
    );
  }

  const selectedService = (assistant.services || []).find(
    (service) => service.id === selectedServiceId
  );

  const selectedServiceTitle = selectedService
    ? t(`assistantProfile.mockData.services.${selectedService.id}.title`, {
        defaultValue: selectedService.title,
      })
    : null;

  const handleRequestClick = () => {
    if (onRequestAssistant) {
      onRequestAssistant({
        assistantId: assistant.id,
        serviceId: selectedServiceId,
      });
      return;
    }
    setIsRequestModalOpen(true);
  };

  const handleReadReviewsClick = () => {
    const reviewsSection = document.getElementById('ratings-and-reviews');
    if (reviewsSection) {
      reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleContactSupport = () => {
    if (onContactSupport) {
      onContactSupport();
      return;
    }
    setSupportNotice(true);
    window.setTimeout(() => setSupportNotice(false), 3200);
  };

  return (
    <div
      id="assistant-profile-top"
      className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]"
    >
      {withHeader && <CustomerTopBar onSupportClick={handleContactSupport} />}

      <main className="mx-auto max-w-[1200px] px-4 pb-20 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10 lg:pt-7">
        {/* Breadcrumb / Back navigation */}
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[var(--color-text-muted)]">
          <button
            type="button"
            onClick={() => onBack?.()}
            className="inline-flex items-center gap-1.5 rounded-lg py-1 pe-2 text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <ArrowLeft className="msw-rtl-flip h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('assistantProfile.backToAssistants')}</span>
          </button>
          <span aria-hidden="true" className="text-[var(--color-border)]">
            /
          </span>
          <span className="truncate text-[var(--color-text-muted)]">{assistant.name}</span>
        </div>

        {/* Page title */}
        <h1 className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)] sm:text-[30px] lg:text-[32px]">
          {t('assistantProfile.pageTitle')}
        </h1>

        {/* Support feedback banner (local preview fallback) */}
        {supportNotice && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-4 py-3 text-xs font-medium text-[var(--color-info)]"
          >
            <span>{t('assistantProfile.supportNotice')}</span>
            <button
              type="button"
              onClick={() => setSupportNotice(false)}
              className="shrink-0 font-semibold hover:underline cursor-pointer"
            >
              {t('assistantProfile.dismiss')}
            </button>
          </div>
        )}

        {/* Responsive two-column layout */}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-7 xl:grid-cols-[minmax(0,1fr)_372px]">
          {/* Primary content column */}
          <div className="flex min-w-0 flex-col gap-8">
            <Reveal delay={0}>
              <ProfileOverviewSection
                assistant={assistant}
                selectedServiceId={selectedServiceId}
                onSelectService={setSelectedServiceId}
                isSaved={isSaved}
                onToggleSave={() => setIsSaved((prev) => !prev)}
              />
            </Reveal>

            <Reveal delay={1}>
              <RatingsReviewsSection assistant={assistant} />
            </Reveal>
          </div>

          {/* Sticky sidebar column */}
          <RequestSidebarSection
            assistant={assistant}
            selectedServiceTitle={selectedServiceTitle}
            onRequestClick={handleRequestClick}
            onReadReviewsClick={handleReadReviewsClick}
            onContactSupport={handleContactSupport}
          />
        </div>
      </main>

      {/* Mobile sticky CTA bar */}
      <MobileRequestBar
        assistant={assistant}
        onRequestClick={handleRequestClick}
      />

      {/* Frontend-only request draft modal */}
      <RequestPreviewModal
        key={`${selectedServiceId || 'default'}-${isRequestModalOpen ? 'open' : 'closed'}`}
        isOpen={isRequestModalOpen}
        assistant={assistant}
        initialServiceId={selectedServiceId}
        onClose={() => setIsRequestModalOpen(false)}
      />
    </div>
  );
}

export default AssistantProfilePage;
