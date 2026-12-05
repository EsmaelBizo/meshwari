import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  buildAssistantProfileRoute,
  buildBookingPaymentRoute,
  buildBookingTrackingRoute,
  ROUTES,
} from '../constants/route-name';
import { getTaskStatusTranslationKey } from '../constants/task-status';
import MascotLoader from '../components/shared/mascot-loader/mascot-loader';
import ServiceSelectionModal from '../components/shared/service-selection-modal/service-selection-modal';
import { getPersonDisplayName, getUserInitials } from '../components/auth/auth-navigation';
import { getLocalizedApiErrorMessage } from '../services/api/error-handler';
import GuestRoute from '../components/auth/guest-route';
import ProtectedRoute from '../components/auth/protected-route';
import AssistantLayout from '../layouts/assistant-layout/assistant-layout';
import CustomerLayout from '../layouts/customer-layout/customer-layout';
import PublicLayout from '../layouts/public-layout/public-layout';
import {
  useAssistantProfile,
  useBrowseAssistants,
} from '../hooks/assistants/use-assistants';
import { useActiveCategories } from '../hooks/categories/use-categories';
import { useCreateReview, useAssistantReviews } from '../hooks/reviews/use-reviews';
import { useTaskDetail } from '../hooks/tasks/use-tasks';
import { centsToUnits, formatDate } from '../i18n/formatters';
import { markTaskAsReviewed } from '../utils/reviewed-tasks';

// Public & Auth Pages (lazy-loaded per route)
const LandingPage = lazy(() => import('../pages/landing-page/landing-page'));
const LoginPage = lazy(() => import('../pages/login-page/login-page'));
const SignUpPage = lazy(() => import('../pages/sign-up-page/sign-up-page'));
const NotFoundPage = lazy(() => import('../pages/not-found-page/not-found-page'));
const AdminApp = lazy(() => import('../apps/admin/admin-app'));

// Assistant Onboarding Flow (Steps 1–6)
const AssistantRegistration = lazy(() =>
  import('../pages/assistant-registration-page/assistant-registration-page')
);
const AssistantPersonalInfoPage = lazy(() =>
  import('../pages/assistant-personal-info-page/assistant-personal-info-page')
);
const IdentityVerificationPage = lazy(() =>
  import('../pages/identity-verification-page/identity-verification-page')
);
const AssistantServicesSetupPage = lazy(() =>
  import('../pages/assistant-services-setup-page/assistant-services-setup-page')
);
const AssistantAvailabilityPage = lazy(() =>
  import('../pages/assistant-availability-page/assistant-availability-page')
);
const ApplicationStatusPage = lazy(() =>
  import('../pages/application-status-page/application-status-page')
);

// Customer Workspace Pages
const CustomerDashboardPage = lazy(() =>
  import('../pages/customer-dashboard-page/customer-dashboard-page')
);
const FindAssistantsPage = lazy(() =>
  import('../pages/find-assistants-page/find-assistants-page')
);
const AssistantProfilePage = lazy(() =>
  import('../pages/assistant-profile-page/assistant-profile-page')
);
const CreateRequestPage = lazy(() =>
  import('../pages/create-request-page/create-request-page')
);
const BookingTrackingPage = lazy(() =>
  import('../pages/booking-tracking-page/booking-tracking-page')
);
const BookingPaymentPage = lazy(() =>
  import('../pages/booking-payment-page/booking-payment-page')
);
const PaymentCompletePage = lazy(() =>
  import('../pages/payment-complete-page/payment-complete-page')
);
const CustomerNotificationsPage = lazy(() =>
  import('../pages/customer-notifications-page/customer-notifications-page')
);
const CustomerProfileSupportPage = lazy(() =>
  import('../pages/customer-profile-support-page/customer-profile-support-page')
);

// Assistant Workspace Pages
const AssistantDashboard = lazy(() =>
  import('../pages/assistant-dashboard-page/assistant-dashboard')
);
const ActiveTaskPage = lazy(() =>
  import('../pages/active-task-page/active-task-page')
);
const TaskCompletionExpensesPage = lazy(() =>
  import('../pages/task-completion-expenses-page/task-completion-expenses-page')
);
const EarningsSettlementsPage = lazy(() =>
  import('../pages/earnings-settlements-page/earnings-settlements-page')
);
const AssistantProfileSettingsPage = lazy(() =>
  import('../pages/assistant-profile-settings-page/assistant-profile-settings-page')
);

function readAssistantMetrics(item) {
  const services = Array.isArray(item?.services) ? item.services : [];
  const serviceRate = services.find((service) =>
    Number.isFinite(Number(service?.hourlyRate))
  )?.hourlyRate;
  const hourlyCents = Number.isFinite(Number(item?.hourlyRate))
    ? Number(item.hourlyRate)
    : Number(serviceRate);
  const ratingCount = Number(item?.ratingCount ?? item?.reviewCount ?? item?.reviewsCount ?? 0);
  const ratingRaw = item?.ratingAvg ?? item?.averageRating ?? item?.rating;
  const rating =
    ratingCount > 0 && Number.isFinite(Number(ratingRaw)) ? Number(ratingRaw) : null;

  return {
    rating,
    reviewCount: Number.isFinite(ratingCount) ? ratingCount : 0,
    completedJobs: Number(item?.tasksDone ?? item?.completedTasksCount ?? item?.completedJobs ?? 0) || 0,
    hourlyRate: Number.isFinite(hourlyCents) ? centsToUnits(hourlyCents) : null,
  };
}

function mapAssistantCard(item, fallbackName = '') {
  const user = item?.user || item || {};
  const fullName =
    (typeof item?.fullName === 'string' && item.fullName.trim()) ||
    (typeof user?.fullName === 'string' && user.fullName.trim()) ||
    [user.firstName || item?.firstName, user.lastName || item?.lastName]
      .filter((part) => typeof part === 'string' && part.trim())
      .join(' ') ||
    item?.name ||
    '';
  const name = fullName || fallbackName;
  const metrics = readAssistantMetrics(item);
  const initials = name
    ? name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase()
    : 'A';

  const serviceRows = Array.isArray(item.services) ? item.services : [];
  const extraServices = Array.isArray(item.extraServices) ? item.extraServices : [];
  const tags = [
    ...serviceRows
      .map((service) => {
        const label =
          service?.category?.name ||
          service?.name ||
          (typeof service === 'string' ? service : '');
        if (!label) return null;
        return {
          id: service?.category?.id ?? service?.id,
          label,
          tone: 'blue',
        };
      })
      .filter(Boolean),
    ...extraServices
      .filter((label) => typeof label === 'string' && label.trim())
      .map((label) => ({ label: label.trim(), tone: 'lime' })),
  ];

  return {
    id: String(item.userId ?? item.id),
    name,
    initials: initials || 'A',
    rating: metrics.rating,
    reviewCount: metrics.reviewCount,
    completedJobs: metrics.completedJobs,
    hourlyRate: metrics.hourlyRate,
    startingFee: metrics.hourlyRate,
    area: item.workArea || item.city || '',
    specialty: tags[0]?.label || '',
    workArea: item.workArea || item.city || '',
    availableToday: Boolean(item.isAvailable),
    availabilityKey: item.isAvailable ? 'available' : 'unavailable',
    availabilityLabel: '',
    isAvailable: Boolean(item.isAvailable),
    verified: Boolean(item.isVerified),
    bio: item.bio || '',
    services: serviceRows
      .map((service) => String(service?.category?.id ?? service?.id ?? service))
      .filter((serviceId) => serviceId && serviceId !== 'undefined'),
    tags,
    reviews: [],
    extraServices,
  };
}

function mapAssistantProfilePage(data, reviewItems = [], fallbackName = '') {
  const card = mapAssistantCard(data, fallbackName);
  const serviceRows = Array.isArray(data?.services) ? data.services : [];
  const services = serviceRows.map((service, index) => ({
    id: String(service?.id ?? service?.category?.id ?? index),
    title: service?.name || service?.category?.name || '',
    description: '',
    icon: String(service?.name || '').toLowerCase().includes('shop')
      ? 'shopping-cart'
      : 'package',
    accent: index % 2 === 0 ? 'teal' : 'lime',
  }));
  const reviews = reviewItems.map((review) => {
    const authorName = getPersonDisplayName(review.client, '');
    return {
      id: String(review.id),
      authorName,
      authorInitials: authorName ? getUserInitials(authorName) : '',
      rating: Number(review.rating ?? 0),
      timestamp: String(review.createdAt || '').slice(0, 10),
      date: String(review.createdAt || '').slice(0, 10),
      serviceId: 'all',
      serviceLabel: '',
      comment: review.comment || '',
    };
  });
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((review) => {
    const stars = Math.round(review.rating);
    if (counts[stars] != null) counts[stars] += 1;
  });
  const firstName = card.name.split(/\s+/).filter(Boolean)[0] || card.name;

  return {
    ...card,
    liveProfile: true,
    firstName,
    experienceLevelCode: data?.experienceLevel || '',
    experienceLevel: String(data?.experienceLevel || '').replaceAll('_', ' '),
    specialtySummary: card.specialty,
    completedTasks: card.completedJobs,
    totalReviews: card.reviewCount,
    location: card.workArea,
    about: data?.bio || '',
    avatarUrl: data?.imageUrl || '',
    services,
    skills: (Array.isArray(data?.extraServices) ? data.extraServices : [])
      .filter((label) => typeof label === 'string' && label.trim())
      .map((label, index) => ({
        id: `extra-${index}`,
        label: label.trim(),
        serviceId: services[0]?.id || '',
        featured: index === 0,
      })),
    startingRate: {
      amount: card.hourlyRate,
      unit: 'hour',
      disclaimer: '',
    },
    availability: {
      value: card.availabilityLabel || '',
    },
    workArea: {
      value: card.workArea || '',
    },
    goodToKnow: {
      value: '',
    },
    requestFootnote: '',
    ratingDistribution: [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: counts[stars],
      percentage: reviews.length ? Math.round((counts[stars] / reviews.length) * 100) : 0,
    })),
    reviews,
  };
}

function SignUpRoute() {
  const navigate = useNavigate();
  return (
    <SignUpPage
      onNavigateToLogin={() => navigate(ROUTES.LOGIN)}
      onValidSubmit={(registeredUser) =>
        navigate(ROUTES.LOGIN, {
          replace: true,
          state: {
            registeredSuccess: true,
            registeredPhone: registeredUser?.phone || '',
          },
        })
      }
    />
  );
}

function AssistantRegistrationRoute() {
  const navigate = useNavigate();
  return (
    <AssistantRegistration
      onContinue={() => navigate(ROUTES.ASSISTANT_PERSONAL_INFO)}
    />
  );
}

function AssistantPersonalInfoRoute() {
  const navigate = useNavigate();
  return (
    <AssistantPersonalInfoPage
      onBack={() => navigate(ROUTES.ASSISTANT_REGISTRATION)}
      onContinue={() => navigate(ROUTES.ASSISTANT_IDENTITY_VERIFICATION)}
    />
  );
}

function IdentityVerificationRoute() {
  const navigate = useNavigate();
  return (
    <IdentityVerificationPage
      onBack={() => navigate(ROUTES.ASSISTANT_PERSONAL_INFO)}
      onContinue={() => navigate(ROUTES.ASSISTANT_SERVICES_SETUP)}
    />
  );
}

function AssistantServicesSetupRoute() {
  const navigate = useNavigate();
  return (
    <AssistantServicesSetupPage
      onBack={() => navigate(ROUTES.ASSISTANT_IDENTITY_VERIFICATION)}
      onContinue={() => navigate(ROUTES.ASSISTANT_AVAILABILITY)}
    />
  );
}

function AssistantAvailabilityRoute() {
  const navigate = useNavigate();
  return (
    <AssistantAvailabilityPage
      onBack={() => navigate(ROUTES.ASSISTANT_SERVICES_SETUP)}
      onSubmitPreview={() => navigate(ROUTES.ASSISTANT_APPLICATION_STATUS)}
    />
  );
}

function CustomerDashboardRoute() {
  const navigate = useNavigate();
  return (
    <CustomerDashboardPage
      showHeader={false}
      showFooter={false}
      onBrowseServices={(searchQuery) =>
        navigate(ROUTES.FIND_ASSISTANTS, {
          state: { searchQuery },
        })
      }
      onOpenRoute={(route) => {
        if (route) navigate(route);
      }}
    />
  );
}

function FindAssistantsRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation(['services', 'common']);
  const [selectedForService, setSelectedForService] = useState(null);
  const assistantsQuery = useBrowseAssistants({ limit: 50 });
  const categoriesQuery = useActiveCategories();

  const liveAssistants = useMemo(
    () =>
      (assistantsQuery.data?.items || []).map((item) =>
        mapAssistantCard(item, t('common:roles.assistant'))
      ),
    [assistantsQuery.data, t]
  );

  const liveServices = useMemo(
    () =>
      (categoriesQuery.data || []).map((cat) => ({
        id: String(cat.id),
        title: cat.name,
        hourlyRate: centsToUnits(cat.hourlyRate ?? 1000),
      })),
    [categoriesQuery.data]
  );

  return (
    <>
      <FindAssistantsPage
        assistants={liveAssistants}
        isLoading={assistantsQuery.isLoading}
        initialSearchQuery={location.state?.searchQuery ?? ''}
        onSelectAssistant={(assistant) => {
          setSelectedForService(assistant);
        }}
        onViewFullProfile={(assistant) => {
          navigate(buildAssistantProfileRoute(assistant.id));
        }}
      />

      <ServiceSelectionModal
        isOpen={Boolean(selectedForService)}
        onClose={() => setSelectedForService(null)}
        services={liveServices.length > 0 ? liveServices : undefined}
        assistant={
          selectedForService
            ? {
                id: selectedForService.id,
                name: selectedForService.name,
                initials: selectedForService.initials,
                isAvailable: selectedForService.isAvailable,
                availability: selectedForService.availabilityKey
                  ? t(`services:findAssistants.availabilityLabels.${selectedForService.availabilityKey}`)
                  : '',
              }
            : undefined
        }
        onSelectService={(service) => {
          const assistant = selectedForService;
          setSelectedForService(null);
          navigate(ROUTES.CREATE_REQUEST, {
            state: {
              assistantId: assistant?.id,
              assistantName: assistant?.name,
              serviceId: service.id,
              serviceTitle: service.title,
            },
          });
        }}
      />
    </>
  );
}

function AssistantProfileRoute() {
  const { assistantId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation(['common', 'services']);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

  const profileQuery = useAssistantProfile(assistantId);
  const reviewsQuery = useAssistantReviews(assistantId, { page: 1, limit: 20 });
  const categoriesQuery = useActiveCategories();

  const resolvedAssistant = useMemo(() => {
    const data = profileQuery.data;
    if (!data) return null;
    return mapAssistantProfilePage(
      data,
      reviewsQuery.data?.items || [],
      t('common:roles.assistant')
    );
  }, [profileQuery.data, reviewsQuery.data, t]);

  const liveServices = useMemo(
    () =>
      (categoriesQuery.data || []).map((cat) => ({
        id: String(cat.id),
        title: cat.name,
        hourlyRate: centsToUnits(cat.hourlyRate ?? 1000),
      })),
    [categoriesQuery.data]
  );

  if (profileQuery.isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8">
        <MascotLoader isLoading size="large" message={t('common:states.loading')} />
      </div>
    );
  }

  if (profileQuery.isError || !resolvedAssistant) {
    return (
      <div className="msw-container py-16 text-center text-sm text-[var(--color-text-muted)]">
        <p>{getLocalizedApiErrorMessage(profileQuery.error, t)}</p>
        <button
          type="button"
          className="mt-4 font-semibold text-[var(--color-primary-text)]"
          onClick={() => navigate(ROUTES.FIND_ASSISTANTS)}
        >
          {t('common:actions.back', { defaultValue: 'Back' })}
        </button>
      </div>
    );
  }

  return (
    <>
      <AssistantProfilePage
        withHeader={false}
        assistant={resolvedAssistant}
        onBack={() => navigate(ROUTES.FIND_ASSISTANTS)}
        onContactSupport={() => navigate(ROUTES.CUSTOMER_PROFILE_SUPPORT)}
        onRequestAssistant={({ serviceId } = {}) => {
          if (serviceId) {
            navigate(ROUTES.CREATE_REQUEST, {
              state: {
                assistantId: resolvedAssistant.id,
                serviceId,
              },
            });
          } else {
            setIsServiceModalOpen(true);
          }
        }}
      />

      <ServiceSelectionModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        services={liveServices.length > 0 ? liveServices : undefined}
        assistant={{
          id: resolvedAssistant.id,
          name: resolvedAssistant.name,
          initials: resolvedAssistant.initials,
        }}
        onSelectService={(service) => {
          setIsServiceModalOpen(false);
          navigate(ROUTES.CREATE_REQUEST, {
            state: {
              assistantId: resolvedAssistant.id,
              serviceId: service.id,
              serviceTitle: service.title,
            },
          });
        }}
      />
    </>
  );
}

function CreateRequestRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state || {};

  return (
    <CreateRequestPage
      showHeader={false}
      initialAssistantId={routeState.assistantId ?? null}
      initialCategoryId={routeState.serviceId ?? null}
      initialCategoryTitle={routeState.serviceTitle ?? null}
      initialDraft={routeState}
      onBackToProfile={(assistant) =>
        navigate(
          assistant?.id
            ? buildAssistantProfileRoute(assistant.id)
            : ROUTES.FIND_ASSISTANTS
        )
      }
      onTrackBooking={(created) =>
        navigate(
          buildBookingTrackingRoute(
            created?.taskId ? String(created.taskId) : created?.referenceCode || ''
          )
        )
      }
    />
  );
}

function BookingPaymentRoute() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  return (
    <BookingPaymentPage
      bookingId={bookingId}
      onPayLater={() => navigate(ROUTES.CUSTOMER_BOOKINGS)}
      onTrackBooking={(_payment, booking) =>
        navigate(buildBookingTrackingRoute(booking?.bookingReference || bookingId || ''))
      }
    />
  );
}

function PaymentCompleteRoute() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const cleanedTaskId = String(bookingId || '').replace(/^MW-/i, '').trim();
  const numericTaskId = /^\d+$/.test(cleanedTaskId) ? Number(cleanedTaskId) : null;

  const taskQuery = useTaskDetail(numericTaskId);
  const assistantReviewsQuery = useAssistantReviews(
    taskQuery.data?.assistantId,
    { page: 1, limit: 50 },
    { enabled: Boolean(taskQuery.data?.assistantId) && !taskQuery.data?.review }
  );
  const createReviewMutation = useCreateReview();

  const existingReview = useMemo(() => {
    if (taskQuery.data?.review) return taskQuery.data.review;
    const items = assistantReviewsQuery.data?.items || [];
    return items.find((item) => Number(item.taskId) === numericTaskId) || null;
  }, [assistantReviewsQuery.data, numericTaskId, taskQuery.data?.review]);

  useEffect(() => {
    if (existingReview && numericTaskId) {
      markTaskAsReviewed(numericTaskId);
    }
  }, [existingReview, numericTaskId]);

  const receipt = useMemo(() => {
    const task = taskQuery.data;
    if (!task) return undefined;
    const assistantName = getPersonDisplayName(task.assistant, '');
    const hours = Number(task.hours ?? 1);
    const taskHourlyRateCents = Number(task.hourlyRate);
    const categoryHourlyRateCents = Number(task.category?.hourlyRate);
    const hourlyRateCents =
      Number.isFinite(taskHourlyRateCents) && taskHourlyRateCents > 0
        ? taskHourlyRateCents
        : Number.isFinite(categoryHourlyRateCents) && categoryHourlyRateCents > 0
          ? categoryHourlyRateCents
          : 0;
    const serviceFee = centsToUnits(hourlyRateCents * hours);
    const expensesTotal = centsToUnits(task.expensesTotal ?? 0);
    const reportedTotalCents = Number(task.totalPrice);
    const totalPaidCents =
      Number.isFinite(reportedTotalCents) && reportedTotalCents > 0
        ? reportedTotalCents
        : hourlyRateCents * hours + Number(task.expensesTotal ?? 0);
    return {
      receiptNumber: `RCP-${task.id}`,
      bookingReference: `MW-${task.id}`,
      status: task.status,
      statusKey: `common:status.${getTaskStatusTranslationKey(task.status, 'completed')}`,
      paymentDate: task.updatedAt ? formatDate(task.updatedAt) : '',
      totalPaid: centsToUnits(totalPaidCents),
      serviceName: task.category?.name || task.description || '',
      lineItems: [
        {
          id: 'service-fee',
          labelKey: 'bookingPayment.amountDue.lineItems.serviceFee.label',
          descriptionKey: 'bookingPayment.amountDue.lineItems.serviceFee.description',
          amount: serviceFee,
        },
        ...(expensesTotal > 0
          ? [
              {
                id: 'expenses',
                labelKey: 'bookingPayment.amountDue.lineItems.expenses.label',
                amount: expensesTotal,
              },
            ]
          : []),
      ],
      assistantName,
      assistant: assistantName
        ? {
            name: assistantName,
            initials: getUserInitials(assistantName),
          }
        : undefined,
      serviceTitle: task.category?.name || task.description || '',
    };
  }, [taskQuery.data]);

  if (
    taskQuery.data &&
    String(taskQuery.data.status).toUpperCase() !== 'COMPLETED'
  ) {
    const nextRoute =
      String(taskQuery.data.status).toUpperCase() === 'AWAITING_PAYMENT'
        ? buildBookingPaymentRoute(bookingId || String(taskQuery.data.id))
        : buildBookingTrackingRoute(bookingId || String(taskQuery.data.id));
    return <Navigate to={nextRoute} replace />;
  }

  return (
    <PaymentCompletePage
      bookingId={bookingId}
      receipt={receipt}
      existingReview={existingReview}
      isLoading={taskQuery.isLoading}
      error={taskQuery.error}
      onRetry={() => taskQuery.refetch()}
      onSubmitReview={async ({ rating, comment }) => {
        if (!numericTaskId) return;
        await createReviewMutation.mutateAsync({
          taskId: numericTaskId,
          rating,
          comment,
        });
      }}
      onSkipReview={() => navigate(ROUTES.CUSTOMER_BOOKINGS)}
      onNavigate={(navId) => {
        if (navId === 'home') navigate(ROUTES.CUSTOMER_DASHBOARD);
        else if (navId === 'services') navigate(ROUTES.FIND_ASSISTANTS);
        else if (navId === 'my-booking') navigate(ROUTES.CUSTOMER_BOOKINGS);
        else if (navId === 'support') navigate(ROUTES.CUSTOMER_PROFILE_SUPPORT);
      }}
    />
  );
}

function CustomerNotificationsRoute() {
  const navigate = useNavigate();

  return (
    <CustomerNotificationsPage
      onNavigateToRoute={(targetRoute, navState) => {
        if (targetRoute) {
          navigate(targetRoute, navState ? { state: navState } : undefined);
        }
      }}
    />
  );
}

function AssistantDashboardRoute() {
  const navigate = useNavigate();
  return (
    <AssistantDashboard
      showHeader={false}
      onOpenActiveTask={(taskId) =>
        navigate(ROUTES.ACTIVE_TASK, {
          state: taskId ? { taskId } : undefined,
        })
      }
    />
  );
}

function ActiveTaskRoute() {
  const navigate = useNavigate();
  return (
    <ActiveTaskPage
      showNavigation={false}
      onOpenCompletionPage={(taskId) =>
        navigate(ROUTES.TASK_COMPLETION, {
          state: taskId ? { taskId } : undefined,
        })
      }
    />
  );
}

function TaskCompletionRoute() {
  const navigate = useNavigate();
  return (
    <TaskCompletionExpensesPage
      showHeader={false}
      onNavigate={(navId) => {
        if (navId === 'dashboard') navigate(ROUTES.ASSISTANT_DASHBOARD);
        else if (navId === 'active-tasks') navigate(ROUTES.ACTIVE_TASK);
        else if (navId === 'earnings') navigate(ROUTES.ASSISTANT_EARNINGS);
        else if (navId === 'profile') navigate(ROUTES.ASSISTANT_PROFILE_SETTINGS);
      }}
    />
  );
}

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-8">
      <MascotLoader isLoading size="large" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
      {/* Public Marketing Routes */}
      <Route element={<PublicLayout />}>
        <Route path={ROUTES.LANDING} element={<LandingPage />} />
      </Route>

      {/* Standalone Authentication Routes (redirect away if already signed in) */}
      <Route element={<GuestRoute />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.SIGNUP} element={<SignUpRoute />} />
      </Route>

      {/* Standalone Assistant Onboarding Flow (Steps 1–6) */}
      <Route
        path={ROUTES.ASSISTANT_ONBOARDING}
        element={<Navigate to={ROUTES.ASSISTANT_REGISTRATION} replace />}
      />
      <Route
        path={ROUTES.ASSISTANT_REGISTRATION}
        element={<AssistantRegistrationRoute />}
      />
      <Route element={<ProtectedRoute allowedRoles={['ASSISTANT']} />}>
        <Route
          path={ROUTES.ASSISTANT_PERSONAL_INFO}
          element={<AssistantPersonalInfoRoute />}
        />
        <Route
          path={ROUTES.ASSISTANT_IDENTITY_VERIFICATION}
          element={<IdentityVerificationRoute />}
        />
        <Route
          path={ROUTES.ASSISTANT_SERVICES_SETUP}
          element={<AssistantServicesSetupRoute />}
        />
        <Route
          path={ROUTES.ASSISTANT_AVAILABILITY}
          element={<AssistantAvailabilityRoute />}
        />
        <Route
          path={ROUTES.ASSISTANT_APPLICATION_STATUS}
          element={<ApplicationStatusPage loginPath={ROUTES.LOGIN} />}
        />
      </Route>

      {/* Customer Workspace Routes (requires CLIENT or ADMIN role) */}
      <Route element={<ProtectedRoute allowedRoles={['CLIENT', 'ADMIN']} />}>
        <Route element={<CustomerLayout />}>
          <Route
            path={ROUTES.CUSTOMER_DASHBOARD}
            element={<CustomerDashboardRoute />}
          />
          <Route
            path={ROUTES.FIND_ASSISTANTS}
            element={<FindAssistantsRoute />}
          />
          <Route
            path={ROUTES.ASSISTANT_PROFILE}
            element={<AssistantProfileRoute />}
          />
          <Route
            path={ROUTES.CREATE_REQUEST}
            element={<CreateRequestRoute />}
          />
          <Route
            path={ROUTES.CUSTOMER_BOOKINGS}
            element={<BookingTrackingPage showHeader={false} />}
          />
          <Route
            path={ROUTES.BOOKING_TRACKING}
            element={<BookingTrackingPage showHeader={false} />}
          />
          <Route
            path={ROUTES.BOOKING_PAYMENT}
            element={<BookingPaymentRoute />}
          />
          <Route
            path={ROUTES.PAYMENT_COMPLETE}
            element={<PaymentCompleteRoute />}
          />
          <Route
            path={ROUTES.CUSTOMER_NOTIFICATIONS}
            element={<CustomerNotificationsRoute />}
          />
          <Route
            path={ROUTES.CUSTOMER_PROFILE_SUPPORT}
            element={<CustomerProfileSupportPage showHeader={false} />}
          />
        </Route>
      </Route>

      {/* Assistant Workspace Routes (requires ASSISTANT or ADMIN role) */}
      <Route element={<ProtectedRoute allowedRoles={['ASSISTANT', 'ADMIN']} />}>
        <Route element={<AssistantLayout />}>
          <Route
            path={ROUTES.ASSISTANT_DASHBOARD}
            element={<AssistantDashboardRoute />}
          />
          <Route
            path={ROUTES.ACTIVE_TASK}
            element={<ActiveTaskRoute />}
          />
          <Route
            path={ROUTES.TASK_COMPLETION}
            element={<TaskCompletionRoute />}
          />
          <Route
            path={ROUTES.ASSISTANT_EARNINGS}
            element={<EarningsSettlementsPage />}
          />
          <Route
            path={ROUTES.ASSISTANT_PROFILE_SETTINGS}
            element={<AssistantProfileSettingsPage />}
          />
        </Route>
      </Route>

      {/* Dedicated Admin Dashboard Application (/admin/*) */}
      <Route path="/admin/*" element={<AdminApp />} />

      {/* 404 Not Found Fallback */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
