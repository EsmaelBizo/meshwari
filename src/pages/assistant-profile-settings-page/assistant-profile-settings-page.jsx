import { useTranslation } from 'react-i18next';
import AppearanceSettingsCard from '../../components/shared/appearance-settings-card';
import Reveal from '../../components/shared/reveal';
import FeedbackBanner from './components/feedback-banner';
import { useAssistantProfile } from './hooks/use-assistant-profile';
import NotificationsSection from './sections/notifications-section/notifications-section';
import EditPhotoModal from './sections/profile-details-section/components/edit-photo-modal';
import ProfileDetailsSection from './sections/profile-details-section/profile-details-section';
import ProfileHeaderSection from './sections/profile-header-section/profile-header-section';
import ActiveSessionsModal from './sections/security-section/components/active-sessions-modal';
import ChangePasswordModal from './sections/security-section/components/change-password-modal';
import SignOutModal from './sections/security-section/components/sign-out-modal';
import SecuritySection from './sections/security-section/security-section';
import WorkAreaModal from './sections/services-preferences-section/components/work-area-modal';
import ServicesPreferencesSection from './sections/services-preferences-section/services-preferences-section';

/**
 * AssistantProfileSettingsPage
 *
 * Meshwari Assistant Profile & Settings page rendered inside AssistantLayout.
 */
export function AssistantProfileSettingsPage() {
  useTranslation(['profile', 'common']);
  const {
    savedProfile,
    profileDraft,
    fieldErrors,
    isProfileDirty,
    isSavingProfile,
    services,
    workArea,
    notifications,
    sessions,
    isSessionsLoading,
    sessionsError,
    refetchSessions,
    isLoggingOutOthers,
    activeModal,
    feedback,
    setActiveModal,
    dismissFeedback,
    updateProfileField,
    resetProfileDraft,
    saveProfileChanges,
    updateAvatar,
    toggleService,
    saveWorkArea,
    toggleNotification,
    handlePasswordChange,
    revokeOtherSessions,
    confirmSignOut,
  } = useAssistantProfile();

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <ProfileHeaderSection
          onRequestSignOut={() => setActiveModal('sign-out')}
        />

        <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

        {/* Asymmetric 2-column desktop grid (stacked cleanly on mobile/tablet) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-7">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <Reveal delay={0}>
              <ProfileDetailsSection
                savedProfile={savedProfile}
                profileDraft={profileDraft}
                fieldErrors={fieldErrors}
                isDirty={isProfileDirty}
                isSaving={isSavingProfile}
                onFieldChange={updateProfileField}
                onReset={resetProfileDraft}
                onSave={saveProfileChanges}
                onOpenEditPhoto={() => setActiveModal('edit-photo')}
              />
            </Reveal>

            <Reveal delay={1}>
              <ServicesPreferencesSection
                services={services}
                workArea={workArea}
                onToggleService={toggleService}
                onOpenWorkArea={() => setActiveModal('work-area')}
              />
            </Reveal>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <Reveal delay={1}>
              <AppearanceSettingsCard />
            </Reveal>

            <Reveal delay={1}>
              <NotificationsSection
                notifications={notifications}
                onToggleNotification={toggleNotification}
              />
            </Reveal>

            <Reveal delay={2}>
              <SecuritySection
                activeSessionCount={sessions.length}
                onOpenChangePassword={() => setActiveModal('change-password')}
                onOpenActiveSessions={() => setActiveModal('active-sessions')}
                onOpenSignOut={() => setActiveModal('sign-out')}
              />
            </Reveal>
          </div>
        </div>
      </div>

      {/* Interactive modals rendered conditionally for clean state initialization */}
      {activeModal === 'edit-photo' && (
        <EditPhotoModal
          isOpen
          onClose={() => setActiveModal(null)}
          profile={savedProfile}
          onSave={updateAvatar}
        />
      )}

      {activeModal === 'work-area' && (
        <WorkAreaModal
          isOpen
          onClose={() => setActiveModal(null)}
          workArea={workArea}
          onSave={saveWorkArea}
        />
      )}

      {activeModal === 'change-password' && (
        <ChangePasswordModal
          isOpen
          onClose={() => setActiveModal(null)}
          onSubmitSuccess={handlePasswordChange}
        />
      )}

      {activeModal === 'active-sessions' && (
        <ActiveSessionsModal
          isOpen
          onClose={() => setActiveModal(null)}
          sessions={sessions}
          isLoading={isSessionsLoading}
          error={sessionsError}
          isLoggingOutOthers={isLoggingOutOthers}
          onRetry={refetchSessions}
          onRevokeOtherSessions={revokeOtherSessions}
        />
      )}

      {activeModal === 'sign-out' && (
        <SignOutModal
          isOpen
          onClose={() => setActiveModal(null)}
          onConfirmSignOut={confirmSignOut}
        />
      )}
    </div>
  );
}

export default AssistantProfileSettingsPage;
