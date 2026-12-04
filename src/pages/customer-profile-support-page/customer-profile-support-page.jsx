import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import AppearanceSettingsCard from '../../components/shared/appearance-settings-card';
import { useReducedMotion } from '../../hooks/use-reduced-motion';
import { useScrollProgress } from '../../hooks/use-scroll-progress';
import { useMyProfile, useUpdateMyProfile } from '../../hooks/users/use-my-profile';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import { useAuthStore } from '../../store/auth-store';
import CustomerHeader from './components/customer-header';
import ContactSupportSection from './sections/contact-support-section/contact-support-section';
import FaqSection from './sections/faq-section/faq-section';
import PersonalInfoSection from './sections/personal-info-section/personal-info-section';

/**
 * Customer Profile & Support page.
 * Connected to GET/PATCH /users/me and POST/GET /support-tickets.
 */
export function CustomerProfileSupportPage({ showHeader = true }) {
  const { t, i18n } = useTranslation(['profile', 'common']);
  const authUser = useAuthStore((state) => state.user);
  const { data: myProfile } = useMyProfile();
  const updateProfileMutation = useUpdateMyProfile();
  const { isScrolled } = useScrollProgress(12);
  const prefersReducedMotion = useReducedMotion();

  const supportMessageRef = useRef(null);

  const fullName =
    [myProfile?.firstName, myProfile?.lastName].filter(Boolean).join(' ') ||
    authUser?.fullName ||
    '';
  const profile = {
    fullName,
    phoneNumber: myProfile?.phone || authUser?.phone || '',
  };

  const handleSaveProfile = async (updatedProfile) => {
    const parts = String(updatedProfile.fullName || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || firstName;

    await updateProfileMutation.mutateAsync({
      firstName,
      lastName,
      preferredLanguage: i18n.resolvedLanguage || i18n.language || 'en',
    });
  };

  const handleJumpToSupport = () => {
    const target = supportMessageRef.current;
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
    target.focus({ preventScroll: true });
  };

  return (
    <div id="top" className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showHeader && (
        <CustomerHeader
          fullName={profile.fullName}
          notifications={[]}
          onMarkAllRead={() => {}}
          onMarkNotificationRead={() => {}}
          activeNavId="support"
          isScrolled={isScrolled}
        />
      )}

      <main className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        {/* Page header */}
        <header className="mb-7 sm:mb-8">
          <h1 className="msw-page-title text-2xl sm:text-[28px] lg:text-[30px] font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
            {t('customer.title')}
          </h1>
          <p className="mt-1.5 text-sm sm:text-[15px] text-[var(--color-text-muted)]">
            {t('customer.subtitle')}
          </p>
        </header>

        {/* Responsive 2-column content grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Primary column: Personal info + FAQs */}
          <div className="space-y-6 lg:col-span-6">
            <PersonalInfoSection
              key={`${profile.fullName}-${profile.phoneNumber}`}
              profile={profile}
              onSaveProfile={handleSaveProfile}
              isSaving={updateProfileMutation.isPending}
              saveError={
                updateProfileMutation.error
                  ? getLocalizedApiErrorMessage(updateProfileMutation.error, t)
                  : ''
              }
            />
            <FaqSection onAskSupport={handleJumpToSupport} />
          </div>

          {/* Secondary column: Appearance + Contact support */}
          <div className="space-y-6 lg:col-span-6">
            <AppearanceSettingsCard />
            <ContactSupportSection messageInputRef={supportMessageRef} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default CustomerProfileSupportPage;
