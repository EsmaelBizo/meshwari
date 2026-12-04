import { useTranslation } from 'react-i18next';
import HowRequestingWorksCard from './components/how-requesting-works-card';
import RequestAssistantCard from './components/request-assistant-card';

/**
 * Sticky sidebar column composing the request action card and the
 * "How requesting works" informational card.
 */
export function RequestSidebarSection({
  assistant,
  selectedServiceTitle = null,
  onRequestClick,
  onReadReviewsClick,
  onContactSupport,
}) {
  const { t } = useTranslation(['services', 'common']);

  return (
    <aside
      aria-label={t('assistantProfile.sidebar.ariaLabel')}
      className="flex flex-col gap-5 lg:sticky lg:top-[108px] lg:self-start"
    >
      <RequestAssistantCard
        assistant={assistant}
        selectedServiceTitle={selectedServiceTitle}
        onRequestClick={onRequestClick}
        onReadReviewsClick={onReadReviewsClick}
      />

      <HowRequestingWorksCard
        content={assistant.howRequestingWorks}
        onContactSupport={onContactSupport}
      />
    </aside>
  );
}

export default RequestSidebarSection;
