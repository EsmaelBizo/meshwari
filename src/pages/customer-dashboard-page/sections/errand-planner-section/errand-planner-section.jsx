import { useTranslation } from 'react-i18next';
import Reveal from '../../../../components/shared/reveal';
import AssistantPreviewCard from './components/assistant-preview-card';
import LiveErrandWindowCard from './components/live-errand-window-card';

export function ErrandPlannerSection({
  durationOptions,
  selectedHours,
  assistant,
  isLoadingAssistants = false,
  assistantIndex,
  totalAssistants,
  onSelectHours,
  onSelectPreviousAssistant,
  onSelectNextAssistant,
  onContinueToRequest,
}) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <section
      id="errand-planner"
      aria-labelledby="errand-planner-heading"
      className="px-4 pb-10 pt-2 sm:px-6 sm:pb-12 lg:px-8 lg:pb-14"
    >
      <div className="mx-auto grid max-w-[1040px] grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Start Column: Value Headline + Verified Assistant Card */}
        <Reveal className="flex flex-col items-start lg:col-span-6">
          <h2
            id="errand-planner-heading"
            className="msw-display-title text-[30px] font-extrabold leading-[var(--leading-display)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)] sm:text-[40px] lg:text-[46px]"
          >
            {t('customerDashboard.planner.headingLine1')}
            <br />
            {t('customerDashboard.planner.headingLine2')}
            <span className="msw-display-highlight text-[var(--color-primary-text)]">
              {t('customerDashboard.planner.headingHighlight1')}
              <br className="hidden sm:inline" />{' '}
              {t('customerDashboard.planner.headingHighlight2')}
            </span>
          </h2>

          <div className="mt-8 w-full sm:mt-10 lg:ps-12">
            <AssistantPreviewCard
              assistant={assistant}
              isLoading={isLoadingAssistants}
              assistantIndex={assistantIndex}
              totalAssistants={totalAssistants}
              onSelectPrevious={onSelectPreviousAssistant}
              onSelectNext={onSelectNextAssistant}
            />
          </div>
        </Reveal>

        {/* End Column: Hourly Session Timer / Live Errand Window */}
        <Reveal delay={1} className="w-full lg:col-span-6">
          <LiveErrandWindowCard
            durationOptions={durationOptions}
            selectedHours={selectedHours}
            onSelectHours={onSelectHours}
            onContinueToRequest={onContinueToRequest}
          />
        </Reveal>
      </div>
    </section>
  );
}

export default ErrandPlannerSection;
