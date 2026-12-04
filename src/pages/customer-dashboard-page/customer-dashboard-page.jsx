import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getPersonDisplayName, getUserInitials } from '../../components/auth/auth-navigation';
import { useBrowseAssistants } from '../../hooks/assistants/use-assistants';
import { useMyProfile } from '../../hooks/users/use-my-profile';
import { useScrollProgress } from '../../hooks/use-scroll-progress';
import { centsToUnits } from '../../i18n/formatters';
import { useAuthStore } from '../../store/auth-store';
import {
  DURATION_OPTIONS,
  ERRAND_PRESETS,
} from './data/customer-dashboard-data';
import CustomerFooter from './sections/customer-footer/customer-footer';
import CustomerHeader from './sections/customer-header/customer-header';
import ErrandHeroSection from './sections/errand-hero-section/errand-hero-section';
import ErrandDraftModal from './sections/errand-planner-section/components/errand-draft-modal';
import ErrandPlannerSection from './sections/errand-planner-section/errand-planner-section';

function mapDashboardAssistant(item, fallbackName = '') {
  const user = item?.user || item || {};
  const rawName =
    (typeof item?.fullName === 'string' && item.fullName.trim()) ||
    (typeof user?.fullName === 'string' && user.fullName.trim()) ||
    [user.firstName || item?.firstName, user.lastName || item?.lastName]
      .filter((part) => typeof part === 'string' && part.trim())
      .join(' ') ||
    item?.name ||
    '';
  const name = rawName || fallbackName;
  const services = Array.isArray(item?.services) ? item.services : [];
  const serviceRate = services.find((service) => Number.isFinite(Number(service?.hourlyRate)))
    ?.hourlyRate;
  const hourlyCents = Number.isFinite(Number(item?.hourlyRate))
    ? Number(item.hourlyRate)
    : Number(serviceRate);
  const ratingCount = Number(item?.ratingCount ?? 0);
  const ratingRaw = item?.ratingAvg ?? item?.averageRating ?? item?.rating;
  const rating =
    ratingCount > 0 && Number.isFinite(Number(ratingRaw)) ? Number(ratingRaw) : null;
  const initials = name
    ? name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase()
    : 'A';
  const specialty = services
    .map((s) => s?.category?.name || s?.name || '')
    .filter(Boolean)
    .join(' · ');

  return {
    id: String(item.userId ?? item.id),
    name,
    initials: initials || 'A',
    rating,
    completedTasks: Number(item.tasksDone ?? item.completedTasksCount ?? item.completedJobs ?? 0) || 0,
    hourlyRate: Number.isFinite(hourlyCents) ? centsToUnits(hourlyCents) : null,
    area: item.workArea || item.city || '',
    specialty: specialty || item.workArea || item.city || '',
    isAvailable: Boolean(item.isAvailable ?? true),
    bio: item.bio || '',
  };
}

export function CustomerDashboardPage({
  showHeader = true,
  showFooter = true,
  onContinueToRequest,
} = {}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const { isScrolled } = useScrollProgress(12);
  const user = useAuthStore((state) => state.user);
  const profileQuery = useMyProfile({ enabled: showHeader });
  const assistantsQuery = useBrowseAssistants({ availableOnly: true, limit: 10 });

  const assistants = useMemo(() => {
    const liveItems = assistantsQuery.data?.items || [];
    const fallbackName = t('common:roles.assistant');
    return liveItems.map((item) => mapDashboardAssistant(item, fallbackName));
  }, [assistantsQuery.data, t]);

  const resolvedProfile = useMemo(() => {
    const source = profileQuery.data || user || {};
    const name = getPersonDisplayName(source, t('common:roles.client', { defaultValue: 'Customer' }));
    return {
      name,
      initials: getUserInitials(name),
      email: source.phone || '',
    };
  }, [profileQuery.data, t, user]);

  const [activeNavId, setActiveNavId] = useState('home');
  const [query, setQuery] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState(null);
  const [selectedHours, setSelectedHours] = useState(2);
  const [assistantIndex, setAssistantIndex] = useState(0);
  const [hasValidationError, setHasValidationError] = useState(false);
  const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);

  const selectedPreset =
    ERRAND_PRESETS.find((item) => item.id === selectedPresetId) || null;
  const selectedDuration =
    DURATION_OPTIONS.find((item) => item.hours === selectedHours) ||
    DURATION_OPTIONS[1];
  const safeIndex = assistants.length > 0 ? assistantIndex % assistants.length : 0;
  const currentAssistant = assistants[safeIndex] || null;

  const validationError = hasValidationError
    ? t('customerDashboard.hero.validationError')
    : '';

  const handleQueryChange = (value) => {
    setQuery(value);
    if (hasValidationError && value.trim().length > 0) {
      setHasValidationError(false);
    }
    if (selectedPresetId) {
      const matched = ERRAND_PRESETS.find((item) => {
        const localizedPrompt = t(`customerDashboard.hero.presets.${item.id}.prompt`, {
          defaultValue: item.prompt,
        });
        return localizedPrompt === value || item.prompt === value;
      });
      if (!matched) {
        setSelectedPresetId(null);
      }
    }
  };

  const handleClearQuery = () => {
    setQuery('');
    setSelectedPresetId(null);
    setHasValidationError(false);
  };

  const handleSelectPreset = (preset) => {
    setSelectedPresetId(preset.id);
    setQuery(
      t(`customerDashboard.hero.presets.${preset.id}.prompt`, {
        defaultValue: preset.prompt,
      })
    );
    setSelectedHours(preset.recommendedHours);
    setHasValidationError(false);
  };

  const handleOpenDraftPreview = () => {
    if (!query.trim()) {
      setHasValidationError(true);
      return;
    }
    setHasValidationError(false);
    setIsDraftModalOpen(true);
  };

  const handleSelectPreviousAssistant = () => {
    if (assistants.length === 0) return;
    setAssistantIndex(
      (prev) => (prev - 1 + assistants.length) % assistants.length
    );
  };

  const handleSelectNextAssistant = () => {
    if (assistants.length === 0) return;
    setAssistantIndex((prev) => (prev + 1) % assistants.length);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showHeader && (
        <CustomerHeader
          profile={resolvedProfile}
          notifications={[]}
          activeNavId={activeNavId}
          isScrolled={isScrolled}
          onSelectNav={setActiveNavId}
          onMarkAllNotificationsRead={() => {}}
          onMarkNotificationRead={() => {}}
        />
      )}

      <main className="flex-1">
        <ErrandHeroSection
          query={query}
          selectedPresetId={selectedPresetId}
          presets={ERRAND_PRESETS}
          validationError={validationError}
          onQueryChange={handleQueryChange}
          onClearQuery={handleClearQuery}
          onSelectPreset={handleSelectPreset}
          onSubmitSearch={handleOpenDraftPreview}
        />

        <ErrandPlannerSection
          durationOptions={DURATION_OPTIONS}
          selectedHours={selectedHours}
          assistant={currentAssistant}
          isLoadingAssistants={assistantsQuery.isLoading}
          assistantIndex={safeIndex}
          totalAssistants={assistants.length}
          onSelectHours={setSelectedHours}
          onSelectPreviousAssistant={handleSelectPreviousAssistant}
          onSelectNextAssistant={handleSelectNextAssistant}
          onContinueToRequest={handleOpenDraftPreview}
        />
      </main>

      {showFooter && <CustomerFooter />}

      <ErrandDraftModal
        isOpen={isDraftModalOpen}
        query={query}
        preset={selectedPreset}
        durationOption={selectedDuration}
        assistant={currentAssistant}
        onClose={() => setIsDraftModalOpen(false)}
        onResetDraft={() => setIsDraftModalOpen(false)}
        onContinueToRequest={
          onContinueToRequest
            ? () => {
                setIsDraftModalOpen(false);
                onContinueToRequest({
                  query,
                  presetId: selectedPresetId,
                  durationHours: selectedHours,
                  assistantId: currentAssistant?.id,
                });
              }
            : undefined
        }
      />
    </div>
  );
}

export default CustomerDashboardPage;
