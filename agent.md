# agent.md — Meshwari Frontend Technical Reference & Implementation Log

## 1. Project Overview
**Meshwari (مشواري)** is a React + Vite + Tailwind CSS v4 bilingual (English & Arabic RTL/LTR) web application for on-demand, hourly verified personal assistance.

The codebase has evolved through six verified stages:
1. **Stage 1 — Public Landing Page**: Implemented the public marketing page (`/`) from `CONTRIBUTING.md`, `landing-page svg.txt`, and `animations.html`.
2. **Stage 2 — Full Frontend Integration (`INTEGRATION_REPORT.md`)**: Unified all 21 pages (Public, Auth, 6-step Assistant Onboarding, 6-page Customer Workspace, 5-page Assistant Workspace, and 404 fallback) plus `ServiceSelectionModal` under React Router v7 and TanStack Query root providers.
3. **Stage 3 — UI/UX Refinement & Design System Standardization (`UI_REFINEMENT_REPORT.md`)**: Established a centralized design system in `src/index.css`, upgraded `BrandLogo` with the official Meshwari SVG mark, standardized core UI primitives, consolidated 14 duplicated onboarding/auth files plus workspace header chrome, and systematically tightened spacing, visual density, color consistency, and responsive structure across all 21 pages.
4. **Stage 4 — Complete Dark Mode Implementation**: Established a centralized Light / Dark / System theming architecture (`ThemeProvider`, `useTheme`, no-FOUC `index.html` boot script, `localStorage` persistence), expanded `src/index.css` into a full semantic color token system with WCAG 2.2 AA-verified Light and Dark palettes preserving Meshwari's visual identity, added an accessible 3-mode `ThemeToggle` and `AppearanceSettingsCard` across navigation and settings surfaces, and refactored all shared UI components, layouts, custom SVGs, and all 21 pages to consume semantic tokens.
5. **Stage 5 — Complete Internationalization (i18n) & Arabic RTL Support (`I18N_IMPLEMENTATION_REPORT.md`)**: Implemented full English (`en`, LTR) and Arabic (`ar`, RTL) localization using `i18next`, `react-i18next`, and `i18next-browser-languagedetector`, added a synchronous no-FOUC language/direction boot script in `index.html`, centralized `lang`/`dir` synchronization, created 7 structured EN/AR translation namespaces (`2,306` matching keys), added a reusable flag-free `LanguageSwitcher`, adapted Arabic `Alexandria` typography and Tailwind CSS v4 logical properties across all 21 pages, shared components, and layouts, and introduced centralized `Intl` formatting utilities.
6. **Stage 6 — Arabic Typography & Heading Overlap Fix**: Diagnosed and resolved vertical line overlap and cursive tracking artifacts across Arabic `Alexandria` headings by introducing a centralized, language-adaptive typography token system (`--leading-*`, `--tracking-*`, `--display-line-gap`, `--font-arabic`) and semantic `.msw-*` heading primitives in `src/index.css`, adding Tailwind CSS v4 cascade guards for Arabic headings, prose, tracking, uppercase, and truncated headings, and refactoring 36 JSX files across all 21 pages and shared modals/UI primitives while preserving English typography and Light/Dark Mode.

---

## 2. Architecture & Routing

- **Stack (`package.json`)**: React 19, React Router DOM v7, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, TanStack React Query v5, Zustand v5, Axios, `clsx`, `tailwind-merge`, `class-variance-authority`, `i18next` (`^27.2.10`), `react-i18next` (`^18.0.3`), `i18next-browser-languagedetector` (`^8.3.1`).
- **Entry Point (`src/main.jsx`)**: Imports `./i18n` before rendering `<App />` so i18next is initialized prior to first render.
- **Application Root (`src/app/app.jsx`)**: Wraps `<AppRoutes />` with `ThemeProvider`, `QueryClientProvider`, `BrowserRouter`, and `<ScrollToTop />`.
- **Centralized Routes (`src/constants/route-name.js` & `src/app/appRoutes.jsx`)**:
  - **Public (`PublicLayout`)**: `/` (`LandingPage`), `*` (`NotFoundPage`).
  - **Standalone Auth**: `/login` (`LoginPage`), `/signup` (`SignUpPage`).
  - **Standalone Assistant Onboarding (Steps 1–6)**: `/assistant/onboarding` → `/register`, `/personal-info`, `/verify`, `/services`, `/availability`, `/status`.
  - **Customer Workspace (`CustomerLayout`)**: `/customer`, `/customer/assistants`, `/customer/assistants/:assistantId`, `/customer/create-request`, `/customer/bookings`, `/customer/bookings/:bookingId`, `/customer/support`.
  - **Assistant Workspace (`AssistantLayout`)**: `/assistant`, `/assistant/active-task`, `/assistant/completion`, `/assistant/earnings`, `/assistant/profile`.
- **SPA Refresh Support**: `public/_redirects` and `vercel.json` rewrite all routes to `index.html`.
- **No Invented Backend / Auth Guards**: All interactive flows use mock data and local React state until the backend API contract (`src/lib/api-client.js`) and role-based route guards are connected.

---

## 3. UI/UX Refinement & Design System

### 3.1 Design System Architecture (`src/index.css`)
`src/index.css` is the single source of truth for Meshwari's visual language, combining Tailwind v4 `@theme` definitions, `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`, `170` CSS custom properties across `:root` (Light Mode) and `[data-theme="dark"]` (Dark Mode), backward-compatible `--meshwari-*` aliases, base styles, `.msw-*` reusable component utilities, controlled theme-switch transitions, Arabic typography & RTL overrides (`html[lang='ar']` / `[dir='rtl']`), `.msw-rtl-flip`, `.msw-ltr-isolate`, and signature motion/reduced-motion rules.

### 3.2 Spacing, Typography, Radius & Layout Tokens
- **Base Scale**: `--space-1` (`0.25rem` / `4px`) through `--space-16` (`4rem`).
- **Semantic Layout Spacing**:
  - `--space-page-x`: `1rem` (mobile) → `1.5rem` (`sm` ≥640px) → `2rem` (`lg` ≥1024px)
  - `--space-page-y`: `1.25rem` (mobile) → `1.5rem` (`sm`) → `1.75rem` (`lg`)
  - `--space-section-y`: `3rem` (mobile) → `3.75rem` (`sm`) → `4.5rem` (`lg`)
  - `--space-card-pad`: `1.25rem` | `--space-card-pad-sm`: `1rem` | `--space-field-gap`: `0.875rem`
- **Layout Dimensions**: `--container-max: 1200px`, `--container-narrow: 760px`, `--header-height: 64px`, `--header-height-public: 68px`.
- **Typography**: English uses `Outfit` (`--font-display`) and `Fira Sans` (`--font-sans`); Arabic overrides both to `Alexandria` with adjusted line-height and zero letter-spacing.
- **Radii**: `--radius-sm` (`8px`) through `--radius-2xl` (`24px`) and `--radius-pill` (`9999px`).

### 3.3 Shared Components, Variants & Important Props

| Component | Path | Variants / Key Props & Responsibility |
|---|---|---|
| `ThemeProvider` / `useTheme` | `src/context/theme-context.jsx` | Centralized theme state (`light`, `dark`, `system`), `resolvedTheme`, `isDark`, `setThemeMode`, OS `matchMedia` listener, `localStorage` persistence (`meshwari-theme`), cross-tab sync. |
| `ThemeToggle` | `src/components/shared/theme-toggle.jsx` | Accessible localized 3-mode radiogroup (`Light`, `Dark`, `System`) with RTL-aware roving tabindex arrow/Home/End keyboard navigation. |
| `LanguageSwitcher` | `src/components/shared/language-switcher.jsx` | Reusable accessible one-click switcher (`variant`: `pill` for headers, `segmented` for drawers/settings; `size`: `sm`, `md`). Displays target language (`العربية` / `English`) without country flags. |
| `AppearanceSettingsCard` | `src/components/shared/appearance-settings-card.jsx` | Reusable localized settings card exposing both `ThemeToggle` and segmented `LanguageSwitcher` on Customer & Assistant Profile/Settings pages. |
| `Button` | `src/components/ui/button.jsx` | `variant`: `primary`, `secondary`, `lime`, `outline`, `ghost`, `danger`, `darkGlass`; `size`: `xs`, `sm`, `md`, `lg`; `loading`, `disabled`, `fullWidth`, `to`, `href`. |
| `Card` | `src/components/ui/card.jsx` | `variant`: `default`, `subtle`, `elevated`, `interactive`, `dark`; `padding`: `none`, `sm`, `md`, `lg`; polymorphic `as`. |
| `Badge` | `src/components/ui/badge.jsx` | `intent`: `neutral`, `primary`, `lime`, `success`, `warning`, `error`, `info`, `dark`; `size`: `sm`, `md`; `dot` (renders `StatusDot`). |
| `Input` / `Select` | `src/components/ui/input.jsx` | Logical RTL spacing (`ps-9`, `pe-10`, `start-3`, `end-2.5`, `ms-0.5`), auto-wired ARIA error/hint bindings. |
| `Modal` | `src/components/ui/modal.jsx` | Localized close ARIA label, Escape-key & backdrop close, `sm`/`md`/`lg` sizes. |
| `PageHeader` / `SectionHeader` | `src/components/ui/section-header.jsx` | `eyebrow`, `title`, `subtitle`, `action`, `align` (`left`, `center`). |
| `EmptyState` | `src/components/ui/empty-state.jsx` | `icon`, `title`, `description`, `action`. |
| `StatusDot` | `src/components/ui/status-dot.jsx` | Signature Meshwari breathing lime indicator (`size`, `delay`). |
| `BrandLogo` | `src/components/shared/brand-logo.jsx` | Official Meshwari Deep Teal `M` + Fresh Lime checkmark SVG mark (never mirrored in RTL) with localized wordmark (`Meshwari` / `مشواري`). |
| `OnboardingHeader` | `src/components/shared/onboarding-header.jsx` | Uniform `64px` sticky header with `BrandLogo`, `LanguageSwitcher`, `ThemeToggle`, and localized Help trigger for all 6 onboarding steps. |
| `OnboardingStepBar` | `src/components/shared/onboarding-step-bar.jsx` | Localized 6-segment progress indicator with translated ARIA `aria-valuetext` and step counter. |
| `AuthFooter` | `src/components/shared/auth-footer.jsx` | Localized compact legal footer for Login and Sign Up (`sm:text-start`). |
| `WorkspaceHeader` | `src/layouts/components/workspace-header.jsx` | Shared `64px` workspace header with desktop & mobile `LanguageSwitcher` + `ThemeToggle`, logical RTL popover anchoring (`end-0`, `-end-1`, `text-start`), and `msw-rtl-flip` on `LogOut`. |
| `ServiceSelectionModal` | `src/components/shared/service-selection-modal/` | Fully localized and RTL-compatible pre-request service selector triggered from `FindAssistantsPage` and `AssistantProfilePage`. |

---

## 4. Dark Mode Implementation (Stage 4)

- **Provider & Persistence**: `ThemeProvider` (`src/context/theme-context.jsx`) manages `light`, `dark`, and `system` modes persisted in `localStorage` under `'meshwari-theme'`, initialized synchronously in `index.html` with zero FOUC and synchronized across tabs.
- **Semantic Tokens**: `170` CSS variables in `src/index.css` covering Light (`:root`) and green-tinted charcoal Dark (`[data-theme="dark"]`) palettes, mathematically verified against WCAG 2.2 AA (`>= 4.5:1` text, `>= 3.0:1` UI borders).
- **Theme + Language Independence**: Changing language updates only `lang`, `dir`, `data-lang`, and `meshwari-language`; changing theme updates only `data-theme`, `data-theme-mode`, `.dark`, `colorScheme`, and `meshwari-theme`. Neither resets the other.

---

## 5. Internationalization & Arabic RTL Support (Stage 5)

### 5.1 Libraries Used & Versions
- `i18next`: `^27.2.10`
- `react-i18next`: `^18.0.3`
- `i18next-browser-languagedetector`: `^8.3.1`

### 5.2 i18next Configuration (`src/i18n/index.js` & `src/i18n/language-config.js`)
- Initialized synchronously via `import './i18n'` in `src/main.jsx` before React renders `<App />`.
- Configured with `supportedLngs: ['en', 'ar']`, `nonExplicitSupportedLngs: true`, `load: 'languageOnly'`, `fallbackLng: 'en'`, `defaultNS: 'common'`, `interpolation: { escapeValue: false }`, and `react: { useSuspense: false }`.
- `normalizeLanguage()` maps any BCP-47 Arabic tag (`ar`, `ar-SY`, `ar-SA`, `ar-AE`, `ar-EG`, etc.) to `ar` and falls back safely to `en` for any unsupported browser locale.

### 5.3 Translation Folder Structure
```
src/i18n/
├── index.js
├── language-config.js
├── formatters.js
└── locales/
    ├── en/
    │   ├── common.json      (140 keys)
    │   ├── landing.json     (89 keys)
    │   ├── auth.json        (117 keys)
    │   ├── onboarding.json  (433 keys)
    │   ├── dashboard.json   (757 keys)
    │   ├── services.json    (585 keys)
    │   └── profile.json     (185 keys)
    └── ar/
        ├── common.json      (140 keys)
        ├── landing.json     (89 keys)
        ├── auth.json        (117 keys)
        ├── onboarding.json  (433 keys)
        ├── dashboard.json   (757 keys)
        ├── services.json    (585 keys)
        └── profile.json     (185 keys)
```
Total: **2,306** matching keys per language across **7** domain namespaces.

### 5.4 Supported Languages & Namespaces
- **Supported Languages**: English (`en`, `ltr`) and Arabic (`ar`, `rtl`).
- **Namespaces**:
  - `common`: Brand wordmark, navigation, headers, footers, actions, statuses, theme labels, language switcher labels, notifications, onboarding step bar, days, `NotFoundPage`.
  - `landing`: Public landing page (Hero, LiveTaskCard, Services, HowItWorks, TrustSafety, RunnerCTA).
  - `auth`: `LoginPage`, `SignUpPage`, `ForgotPasswordModal`, legal modals, password strength requirements.
  - `onboarding`: All 6 Assistant Onboarding steps (`Registration`, `PersonalInfo`, `IdentityVerification`, `ServicesSetup`, `Availability`, `ApplicationStatus`).
  - `services`: `ServiceSelectionModal`, `FindAssistantsPage`, `AssistantProfilePage`, `CreateRequestPage`.
  - `dashboard`: `CustomerDashboardPage`, `BookingTrackingPage`, `AssistantDashboardPage`, `ActiveTaskPage`, `TaskCompletionExpensesPage`, `EarningsSettlementsPage`.
  - `profile`: `CustomerProfileSupportPage`, `AssistantProfileSettingsPage`.

### 5.5 Language Detection & Persistence
- Detection order via `i18next-browser-languagedetector`: `['localStorage', 'navigator']` using key `'meshwari-language'`, cached in `localStorage`.
- `index.html` executes a synchronous inline boot script before first paint to read `'meshwari-language'` (or `navigator.languages`) and apply `lang`, `dir`, and `data-lang` on `<html>` with zero layout flicker.
- Cross-tab synchronization listens to `window` `storage` events for `'meshwari-language'`.

### 5.6 LanguageSwitcher Component (`src/components/shared/language-switcher.jsx`)
- Single reusable component used across the entire app:
  - `variant="pill"` in `Navbar` (desktop), `WorkspaceHeader` (desktop), `OnboardingHeader`, `LoginPage` header, and `SignUpPage` `AuthHeader`.
  - `variant="segmented"` in `Navbar` mobile drawer, `WorkspaceHeader` mobile drawer, and `AppearanceSettingsCard` on Customer & Assistant Profile/Settings pages.
- Displays the opposite language (`العربية` when English is active; `English` when Arabic is active) with a `Globe` icon and zero country flags.

### 5.7 Centralized Direction Management
- `applyLanguageToDocument(language)` in `src/i18n/index.js` is the single source of truth that updates `document.documentElement.lang`, `document.documentElement.dir`, `document.documentElement.dataset.lang`, and `document.title` on initialization and on every `i18n.on('languageChanged')` event.

### 5.8 RTL Implementation Strategy
- Uses **Tailwind CSS v4** native logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, `border-s`, `border-e`, `rounded-s-*`, `rounded-e-*`, `rtl:` variant) with zero third-party RTL plugins.
- Directional icons (`ArrowLeft`, `ArrowRight`, `ChevronLeft`, `ChevronRight`, `LogOut`) use `.msw-rtl-flip` (`[dir='rtl'] .msw-rtl-flip { transform: scaleX(-1); }`); non-directional icons (`Search`, `Bell`, `Check`, `Calendar`, `MapPin`, `BrandLogo`) are preserved unmirrored.
- Direction-independent tokens (phone numbers, email addresses, booking/task IDs like `#MW-4821` and `#TSK-1008`, live timers, URLs) use `dir="ltr"` / `.msw-ltr-isolate`.
- Key animations in `src/index.css` (`.meshwari-nav-link::after`, `.meshwari-progress-fill`, `.meshwari-hero-card`, `.meshwari-btn-sheen`, `ScrollProgressBar`) are RTL-aware.

### 5.9 Typography Rules & Centralized Tokens for Arabic & English (Stage 6)
- **Font Families**:
  - **English (`en`)**: `Outfit` (`--font-display`) for headings/display, `Fira Sans` (`--font-sans`) for body and UI.
  - **Arabic (`ar`)**: `Alexandria` (`--font-arabic`, weights `400`, `500`, `600`, `700`, `800` loaded in `index.html`) applied to both `--font-display` and `--font-sans` under `html[lang='ar'], html[dir='rtl']`.
- **Root Cause Fixed**:
  1. `Alexandria` Bold/ExtraBold (`700`–`800`) reaches `~1.01em` above the baseline on dotted letters with shadda (`فّ` in `ووفّر`, `وّ` in `فوّض`) and `~0.40em` below the baseline on descenders and sub-dots (`ي، ض، ر، و، ق، م`), requiring at least `1.41em` baseline-to-baseline clearance to prevent vertical ink collision. Previous Arabic tokens (`--leading-hero: 1.30`, `--leading-display: 1.34`, `--leading-page-title: 1.38` on desktop) fell below this threshold and caused direct shadda/descender overlap on multi-line headings (most visibly on the landing hero `اليومية بثقة` / `ووفّر وقتك`).
  2. Tailwind CSS v4 named size utilities (`text-3xl` = `1.2`, `text-4xl` = `1.111`, `text-5xl` = `1.0`) implicitly injected tight Latin line-heights on headings lacking explicit overrides, while unlayered `.msw-modal-title` conflicted with `leading-[var(--leading-section-title)]` in `ServiceSelectionModal`, and `ApplicationStatusPage` retained a hardcoded `sm:leading-[1.55]` subtitle override.
  3. Non-heading Arabic labels, buttons, table headers, legends, and modal eyebrows needed zero `letter-spacing` and `text-transform: none` to preserve cursive joining; `.truncate` headings and `.line-clamp-*` blocks needed vertical `padding-block` to prevent `overflow: hidden` from clipping Arabic descenders and diacritics.
- **Language-Adaptive CSS Custom Properties (`src/index.css`)**:
  | Token | English (`:root`) | Arabic (`<640px`) | Arabic (`≥640px`) | Arabic (`≥1024px`) | Usage |
  |---|---|---|---|---|---|
  | `--font-arabic` | `'Alexandria', ui-sans-serif, system-ui, -apple-system, sans-serif` | Referenced by `--font-display` & `--font-sans` | — | — | Single source of truth for Arabic font family |
  | `--leading-hero` | `1.05` | `1.52` | `1.50` | `1.48` | Landing hero H1 (`44px–64px`) |
  | `--leading-display` | `1.10` | `1.56` | `1.54` | `1.52` | Section display H2s, Runner CTA, Onboarding & Dashboard heroes, 404 (`30px–56px`) |
  | `--leading-page-title` | `1.18` | `1.52` | `1.50` | `1.50` | Workspace, Auth, Profile & Service page titles (`24px–34px`) |
  | `--leading-section-title` | `1.25` | `1.55` | `1.55` | `1.55` | Section, centered `SectionHeader`, form & service card headings (`18px–28px`) |
  | `--leading-card-title` | `1.30` | `1.56` | `1.56` | `1.56` | Card, dashboard & modal headings (`16px–22px`) |
  | `--leading-subheading` | `1.35` | `1.58` | `1.58` | `1.58` | Compact subheadings & list item titles (`14px–16px`) |
  | `--leading-body` | `1.50` | `1.70` | `1.70` | `1.70` | Standard body & UI text |
  | `--leading-body-relaxed` | `1.625` | `1.80` | `1.80` | `1.80` | Subtitles, descriptions & long-form prose |
  | `--tracking-hero` / `--tracking-display` / `--tracking-heading` / `--tracking-subheading` / `--tracking-eyebrow` / `--tracking-button` | `-0.04em` / `-0.03em` / `-0.02em` / `-0.01em` / `0.06em` / `0.01em` | `0` | `0` | `0` | Preserves cursive Arabic joining across headings, labels & buttons |
  | `--display-line-gap` | `0.25rem` | `0.25rem` | `0.25rem` | `0.25rem` | Subtle consistent separation on `.msw-display-highlight` stacked spans (no margin hacks) |
- **Semantic Typography Primitives (`@layer components` + Arabic Cascade Guards)**:
  - `.msw-hero-title`, `.msw-display-title`, `.msw-display-highlight`, `.msw-page-title`, `.msw-section-title`, `.msw-card-title`, `.msw-modal-title`, `.msw-subheading`, `.msw-eyebrow`.
  - Unlayered Arabic cascade guards in `src/index.css` protect `h1`–`h6`, `.leading-tight`/`.leading-snug`/`.leading-relaxed`, `.uppercase:not(.msw-ltr-isolate)`, `button`/`label`/`legend`/`dt`/`th`/`[class*="tracking-"]:not(.msw-ltr-isolate)`, and add `padding-block: 0.1em` on truncated headings (`h1..h4.truncate`, `.font-display.truncate`) and `padding-block: 0.06em` on `[class*="line-clamp-"]` so `overflow: hidden` never clips Arabic descenders or diacritics.
  - Standardized across all 21 pages, shared modals (`ServiceSelectionModal`, `Modal`), and display highlight headings (`HeroSection`, `ServicesSection`, `TrustSafetySection`, `RunnerCtaSection`, `ErrandHeroSection`, `ErrandPlannerSection`, `ApplicationStatusPage`, `AvailabilityIntro`, `ValueProposition`, `AssistantPersonalInfoPage`).

### 5.10 Locale Formatting Utilities (`src/i18n/formatters.js`)
- Centralized `Intl`-based helpers: `formatCurrency`, `formatNumber`, `formatPercent`, `formatDate`, `formatTime`, `formatFileSize`.
- Preserves existing **USD (`$`)** currency and **Gregorian calendar** (`ca-gregory`) with consistent Western Arabic numerals (`nu-latn`, `ar-EG-u-ca-gregory-nu-latn`) so prices, ratings, dates, and IDs remain crisp and predictable in Arabic UI.

### 5.11 Theme Compatibility
- Fully compatible across all 6 combinations (`English` / `Arabic` × `Light` / `Dark` / `System`).
- Uses the exact same semantic CSS tokens (`--color-*` / `--meshwari-*`) in both languages with zero duplicated theme logic.

### 5.12 Important Shared Components & All 21 Pages Updated
- **Shared & Layouts**: `index.html`, `src/index.css`, `src/main.jsx`, `LanguageSwitcher`, `ThemeToggle`, `AppearanceSettingsCard`, `BrandLogo`, `OnboardingHeader`, `OnboardingStepBar`, `AuthFooter`, `Input`/`Select`, `Modal`, `WorkspaceHeader`, `Navbar`, `Footer`, `ScrollProgressBar`, `CustomerLayout`, `AssistantLayout`, `ServiceSelectionModal`.
- **All 21 Pages Translated & RTL-Refactored**:
  - Public (2): `LandingPage`, `NotFoundPage`.
  - Auth (2): `LoginPage`, `SignUpPage`.
  - Onboarding (6): `AssistantRegistrationPage`, `AssistantPersonalInfoPage`, `IdentityVerificationPage`, `AssistantServicesSetupPage`, `AssistantAvailabilityPage`, `ApplicationStatusPage`.
  - Customer Workspace (6): `CustomerDashboardPage`, `FindAssistantsPage`, `AssistantProfilePage`, `CreateRequestPage`, `BookingTrackingPage`, `CustomerProfileSupportPage`.
  - Assistant Workspace (5): `AssistantDashboardPage`, `ActiveTaskPage`, `TaskCompletionExpensesPage`, `EarningsSettlementsPage`, `AssistantProfileSettingsPage`.

### 5.13 Accessibility Considerations
- `<html lang="en|ar" dir="ltr|rtl">` kept synchronized before first paint and on every language toggle.
- `LanguageSwitcher` exposes localized `aria-label`, `lang` attribute on target language text, and `aria-pressed` in segmented mode.
- `ThemeToggle` swaps `ArrowLeft`/`ArrowRight` direction in RTL mode for intuitive roving-tabindex keyboard navigation.
- All modal close buttons, navigation landmarks, progress bars, form validation errors, and toggle switches have localized ARIA labels.

---

## 6. Verification Results

### Executed & Passed (Stage 5 & Stage 6)
- **Arabic Typography & Heading Audit (Stage 6)**: Passed — **0** remaining hardcoded tight `leading-[1.0x]`/`leading-[1.1x]`/`leading-tight`/`leading-none` utilities on `<h1..h6>` across all 196 JSX files (`36` JSX files + `src/index.css` updated); `115` open / `115` close braces balanced in `src/index.css`; **0** undefined CSS custom properties across CSS and JSX; ESLint (`browser,es2020`, JSX enabled) exited with code `0` (**0 errors, 0 warnings**); `node --check` passed on all `51 .js` files (**0 errors**).
- **Source Inventory**: `247` JS/JSX files (`196 .jsx`, `51 .js`), `14` JSON translation files, `2` CSS files in `src/`.
- **Translation Completeness & Key Parity**: Passed — `2,306` EN keys and `2,306` AR keys across 7 namespaces; **0 missing AR keys**, **0 extra keys**, **0 empty translations**.
- **Static `t(...)` Call Resolution**: Passed — `1,434` static `t(...)` references audited across `src/`; **0 missing keys** (all pluralized keys verified with `_one`/`_other` forms in both EN and AR).
- **Hardcoded Arabic Anti-Pattern Audit**: Passed — **0 hardcoded Arabic UI strings** in JSX/JS outside `src/i18n/`.
- **Import & Dependency Resolution**: Passed — `1,038` imports audited across all source files; **0 broken local imports**, **0 undeclared npm packages**.
- **ESLint Static Analysis**: Passed — `eslint` (`browser,es2020`, JSX enabled, `no-dupe-keys`, `no-unreachable`, `no-const-assign`, `no-duplicate-imports`) exited with code `0` across all `src/` files (**0 errors, 0 warnings**).
- **JS Module Syntax Check**: Passed — `node --input-type=module --check` on all `51 .js` files (**0 errors**).
- **CSS & Physical Tailwind Audit**: Passed — `93` open / `93` close braces balanced in `src/index.css`; **0 physical directional Tailwind classes** (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`, `border-l`, `border-r`, `rounded-l`, `rounded-r`) remaining in `src/`.

### Not Executed (Sandbox Environment Limitations)
- **`npm install`, `npm run build` (`vite build`), `npm run lint` (ESLint v10 flat config), and live browser visual/multi-viewport testing (`320px–1440px+`) across all 21 routes in EN/AR × Light/Dark/System**: **Not executed** in this offline sandbox because `node_modules/` is not bundled in the uploaded archive and outbound internet access / `npm install` are disabled.

---

## 7. Remaining Limitations & Next Steps
1. **Local Install, Build & Visual QA**: Extract the archive locally and run `npm install && npm run lint && npm run build && npm run preview`. Visually test all 21 routes across `320–375px`, `375–430px`, `768–1024px`, `1024–1440px`, and `1440px+` in all 6 combinations (`English` / `Arabic` × `Light` / `Dark` / `System`), verifying language/theme persistence across refreshes and route changes.
2. **Arabic Full Plural Forms (Optional Refinement)**: Current pluralized keys provide `_one` and `_other` forms (which `i18next` handles cleanly via fallback); teams wishing to apply formal Arabic dual (`_two`), paucal (`_few`, 3–10), and `_many` (11–99) grammar rules can add those suffixes to pluralized keys in `src/i18n/locales/ar/*.json` with zero code changes.
3. **Backend Localization**: Once backend APIs (`src/lib/api-client.js`) are connected, pass `Accept-Language: i18n.resolvedLanguage` on API requests and localize dynamic server-returned content (e.g., user names, live booking notes, custom service descriptions).

### Recent UI Updates (Login & Assistant Services Setup)
- **Login Page (`src/pages/login-page/`)**: Removed Google and Apple social sign-in buttons, provider icons, and related social auth state/handlers (`social-auth-buttons.jsx`, `social-provider-icons.jsx`, `SOCIAL_PROVIDERS`), keeping email/password login cleanly intact.
- **Assistant Services Setup (`src/pages/assistant-services-setup-page/`)**: Restructured Step 4 to match the updated SVG design — added the `Category` section heading above the two primary category cards (`Shopping & Errands` and `Pickup & Drop-off` with soft mint surface tint), replaced the skills chip card with an interactive `Add your services` input card (`custom-services-card.jsx`) supporting removable custom service chips, and aligned the compact `Experience` selector card alongside it with full Light/Dark mode and EN/AR RTL parity.

## Recent UI & UX Updates (Settlement History, Arabic Typography, Profile z-index & Onboarding Flow)
- **Settlement History & Earnings (`src/pages/earnings-settlements-page/`)**: Aligned layout, KPI cards (`--color-earnings-card-teal`, `--color-earnings-card-lime`, `--color-earnings-card-value`), 4-column `Settlement history` table, status pills (`--color-settlement-paid-*`, `--color-settlement-pending-*`), and `How your earnings add up` breakdown card to the Figma specification with full Light/Dark mode and EN/AR RTL parity.
- **Arabic Typography Scale & Weight (`src/index.css`, `index.html`)**: Added optical Arabic sizing (`font-size: 93.75%`) and calibrated `Alexandria` font-weight tokens (`--ar-weight-extrabold: 700`, `--ar-weight-bold: 600`, `--ar-weight-semibold: 500`, `--ar-weight-medium: 400`) under `html[lang='ar'], html[dir='rtl']`, plus loaded weight `300` in `index.html`.
- **Assistant Profile Layering (`src/pages/assistant-profile-page/sections/profile-overview-section/profile-overview-section.jsx`)**: Applied `z-0` to the decorative header banner and `relative z-10` with top clearance (`pt-11 sm:pt-12`) to the identity header and assistant name container so the assistant's name is never obscured.
- **Streamlined Assistant Onboarding (Steps 1–5)**: Removed intermediate post-step confirmation preview modals/cards (`SubmissionPreview`, `ProfilePreviewCard`, `VerificationPreviewModal`, `SelectionPreviewModal`, `SubmissionPreviewModal`) so valid submissions advance directly to the next onboarding step.

---

## Recent Integration: 3 Customer Pages (Stage 7)

### 1. Integrated Pages, Routes & Layouts
All three customer-facing pages were adapted to Meshwari's latest architecture, semantic design system, Light/Dark/System theme system, and EN/AR RTL localization, and mounted inside `CustomerLayout` (`src/layouts/customer-layout/customer-layout.jsx`) in `src/app/appRoutes.jsx` and `src/constants/route-name.js`:
- **`BookingPaymentPage`** (`src/pages/booking-payment-page/booking-payment-page.jsx`):
  - **Route**: `/customer/bookings/:bookingId/payment` (`ROUTES.BOOKING_PAYMENT`, helper `buildBookingPaymentRoute(bookingId)`).
  - **Purpose**: Customer post-task payment flow supporting Sham Cash wallet transfer (account details, copyable account/reference, QR preview, drag-and-drop receipt upload with PNG/JPG/WebP/PDF & 5 MB validation, optional transfer reference) and Cash to Assistant handoff confirmation, plus a demo submission summary with navigation to payment confirmation or bookings.
  - **Page-specific components**: `PaymentMethodSection`, `ShamCashPanel`, `CashPaymentPanel`, `ReceiptUploadField`, `QrPreviewCard`, `AmountDueCard`, `BookingDetailsCard`, `TaskDetailsModal` (backed by shared `Modal`).
- **`PaymentCompletePage`** (`src/pages/payment-complete-page/payment-complete-page.jsx`):
  - **Route**: `/customer/bookings/:bookingId/payment-complete` (`ROUTES.PAYMENT_COMPLETE`, helper `buildPaymentCompleteRoute(bookingId)`).
  - **Purpose**: Post-payment confirmation banner, itemized receipt summary with copyable booking reference and localized client-side `.txt` receipt download (`utils/receipt-download.js`), optional 5-star assistant review form (`usePaymentReview` hook), and skeleton/error/empty state views.
  - **Page-specific components**: `PaymentStatusBanner`, `ReviewExperienceSection`, `AssistantSummaryCard`, `StarRatingInput` (WAI-ARIA `radiogroup` with RTL-aware arrow-key navigation), `ReceiptSummarySection`, `PaymentCompleteLoadingState`, `PaymentCompleteErrorState`, `PaymentCompleteEmptyState` (backed by shared `EmptyState`).
- **`CustomerNotificationsPage`** (`src/pages/customer-notifications-page/customer-notifications-page.jsx`):
  - **Route**: `/customer/notifications` (`ROUTES.CUSTOMER_NOTIFICATIONS`).
  - **Purpose**: Grouped (`TODAY` / `EARLIER`) customer notification feed with live search, `All` / `Unread` tabs, category filter pills, bulk `Mark all as read` and per-item read/unread toggles with undo toast, and a responsive slide-over/bottom-sheet `NotificationDetailDrawer` wired to relevant customer routes.
  - **Page-specific components**: `NotificationsHeaderSection`, `NotificationsFeedSection`, `NotificationsToolbar`, `NotificationGroup`, `NotificationItem`, `NotificationsEmptyState` (backed by shared `EmptyState`), `NotificationsFooter`, `NotificationDetailDrawer`.

### 2. Shared Component & Layout Integration
- **Reused Shared Primitives**: `Card`, `Button`, `Badge`, `Modal`, `EmptyState`, `StatusDot`, `Reveal`, `useReducedMotion`, `formatCurrency`, `formatFileSize`.
- **Removed Duplicate Standalone Headers**: Removed the three pages' standalone preview headers (`CustomerHeaderSection`, `CustomerHeader`, `CustomerTopBar`) in favor of `CustomerLayout` + `WorkspaceHeader`.
- **Header & Navigation Wiring**: Extended `WorkspaceHeader` (`src/layouts/components/workspace-header.jsx`) with an optional `notificationsFooterLink` prop and connected `CustomerLayout` (`notificationsFooterLink` in the bell popover + `Notifications` item in `customerProfileLinks`) to `ROUTES.CUSTOMER_NOTIFICATIONS`.

### 3. Localization, RTL/LTR & Theme Compatibility
- **Translation Keys**: Added `notifications.viewAll` in `common.json` and `bookingPayment`, `paymentComplete`, and `customerNotifications` in `dashboard.json` across both `en/` and `ar/` (`141` `common` keys and `1,107` `dashboard` keys per language, 100% EN/AR key parity).
- **RTL/LTR**: Replaced all physical directional utilities with logical Tailwind v4 classes (`ps-*`, `pe-*`, `start-*`, `end-*`, `text-end`, `sm:border-s`, `inset-x-4 sm:end-6`), added `.msw-rtl-flip` on `ArrowRight` in `NotificationItem`, `.msw-ltr-isolate` / `dir="ltr"` on booking/receipt/account IDs, and RTL arrow-key swapping in `StarRatingInput`.
- **Light / Dark / System Themes**: Replaced hardcoded hex colors with semantic `--color-*` tokens (`QrPreviewCard` retains a white quiet zone behind the SVG QR modules for scanner legibility in Dark Mode).

### 4. Stage 7 Verification & Limitations
- **Verified**: ESLint static rules (`0` errors, `0` warnings across `src/`), `node --input-type=module --check` on all `.js` files, `0` broken local imports, `0` missing static `t(...)` keys, `100%` EN/AR key parity, and `0` physical directional Tailwind classes in the 3 integrated pages.
- **Not Executed**: `npm install`, `vite build`, and live browser visual/responsive QA across `320px–1440px+` could not run in this offline sandbox (`node_modules/` absent, outbound network disabled).

---

## Stage 8 — NestJS Authentication API Integration & Demo Auth Removal

### 1. Integrated Authentication Endpoints
Base URL configured via `VITE_API_BASE_URL` (defaulting to `https://mushari-production.up.railway.app` in `.env` / `.env.example`):
- `POST /auth/register`: Registers `CLIENT` or `ASSISTANT` accounts (`{ fullName, phone, password, role }`). `ADMIN` is never exposed for public registration.
- `POST /auth/login`: Authenticates with `{ phone, password }`, storing `{ user, accessToken, refreshToken, expiresIn }` and redirecting by role.
- `POST /auth/refresh`: Exchanges `{ refreshToken }` for rotated `{ accessToken, refreshToken, expiresIn }`.
- `GET /auth/sessions`: Fetches active sessions (`[{ id, userAgent, createdAt, expiresAt, isCurrent }]`) with `Authorization: Bearer <accessToken>`.
- `POST /auth/logout`: Ends the current session on the server and clears local auth state, storage, and React Query cache.
- `POST /auth/logout-others`: Revokes all other active sessions on the server and invalidates the `['auth', 'sessions']` query.

### 2. API Client & Authentication Architecture
- **Environment Config**: `.env` and `.env.example` define `VITE_API_BASE_URL=https://mushari-production.up.railway.app`, read once in `src/services/api/client.js`.
- **API Layer (`src/services/api/`)**:
  - `client.js`: Centralized Axios instance setting `Content-Type: application/json`, `Accept-Language`, and `Authorization: Bearer <accessToken>`.
  - `auth.api.js`: Typed/structured wrappers strictly for the 6 documented `/auth/*` endpoints.
  - `error-handler.js`: `ApiError`, `normalizeApiError()`, and `getLocalizedApiErrorMessage()` handling `400`, `401`, `403`, `409`, `429` (5 req/min rate limit), `5xx`, and network errors without exposing stack traces or tokens.
  - `token-storage.js`: Centralized browser storage abstraction.
- **State & Hooks**:
  - `src/store/auth-store.js`: Zustand store (`user`, `accessToken`, `refreshToken`, `expiresAt`, `rememberMe`, `isAuthenticated`) synchronized with `token-storage.js`.
  - `src/hooks/auth/`: TanStack Query hooks `use-login.js`, `use-register.js`, `use-refresh.js`, `use-sessions.js`, `use-logout.js`, `use-logout-others.js`.

### 3. Token Storage Strategy & Limitations
- Because the backend currently returns `accessToken` and `refreshToken` in JSON bodies rather than `HttpOnly` cookies, tokens are persisted via `src/services/api/token-storage.js`: `localStorage` when "Keep me signed in" (`rememberMe`) is checked, or `sessionStorage` otherwise.
- Access is centralized in `token-storage.js`; tokens are never logged, placed in URLs, or included in error messages, and both storages are cleared on logout and failed refresh.
- **Limitation**: Any browser-accessible storage (`localStorage`/`sessionStorage`) is readable by same-origin scripts if an XSS vulnerability occurs. When the backend adds `HttpOnly` refresh cookies, `refreshToken` should move out of JS-accessible storage.

### 4. Refresh-Token Rotation & Concurrency Handling
- `refreshAccessToken()` in `src/services/api/client.js` maintains a single module-level `refreshPromise`.
- Concurrent `401` responses await the same `refreshPromise` instead of firing parallel `/auth/refresh` calls with the same refresh token.
- Upon refresh success, both new `accessToken` and `refreshToken` are immediately saved in `useAuthStore` before queued requests retry (each retried at most once via `_retry = true`).
- `/auth/login`, `/auth/register`, and `/auth/refresh` are excluded from refresh-retry loops.
- If refresh fails, `useAuthStore.getState().clearSession()` clears tokens/user, `AuthFailureBridge` in `src/app/app.jsx` clears `QueryClient`, and the user is redirected to `/login`.

### 5. Protected Routes & Role Handling
- `src/components/auth/protected-route.jsx` (`ProtectedRoute`) blocks unauthenticated users (redirecting to `/login` with `from` state) and enforces `allowedRoles` (`['CLIENT', 'ADMIN']` on `/customer/*`, `['ASSISTANT', 'ADMIN']` on `/assistant/*`).
- `src/components/auth/guest-route.jsx` (`GuestRoute`) redirects already-authenticated users from `/login` and `/signup` to their role home (`getDefaultRouteForRole(user.role)`).
- Roles are never granted on the frontend; backend authorization remains authoritative.

### 6. Removed Authentication Demo Data
- Removed fake `setTimeout` login/registration responses in `use-login-form.js` and `use-sign-up-form.js`.
- Removed demo portal bypass links (`previewWorkspacesTitle`, `customerPortal`, `assistantPortal`) from `LoginPage`.
- Removed hardcoded demo users (`Sarah Morgan` in `CustomerLayout`, `Jordan Davis` in `AssistantLayout` and `assistant-profile-data.js`).
- Removed demo role-switching links (`switchToAssistant` / `switchToCustomer`) from workspace profile menus.
- Removed `INITIAL_ACTIVE_SESSIONS`, `isSignedOutPreview`, `restorePreviewSession`, and unsupported individual session revocation from `AssistantProfileSettingsPage`, `use-assistant-profile.js`, and `ActiveSessionsModal`.

### 7. Remaining Backend Dependencies
- Non-authentication modules (services, assistant listings, bookings, payments, notifications, assistant onboarding steps 2–6, password reset/change, and profile updates) remain on local mock/preview state because their backend endpoints are not yet available.

### 8. Stage 8 Verification Results & Unverified Scenarios
- **Verified in Sandbox**:
  - `.js` syntax check (`node --input-type=module --check`) across all JS files.
  - Local relative import audit across `src/`.
  - 100% EN/AR JSON key parity across all 7 translation namespaces.
  - Zero remaining demo auth artifacts (`INITIAL_ACTIVE_SESSIONS`, `restorePreviewSession`, `previewWorkspacesTitle`, hardcoded `Sarah Morgan` / `Jordan Davis` in layouts/profile).
- **Unverified in Offline Sandbox** (requires local `npm install` and access to the API at `https://mushari-production.up.railway.app`):
  - `npm run build` (`vite build`) — `node_modules/` is not bundled and `npm install` is disabled in the offline sandbox.
  - Live API calls (`POST /auth/register`, `POST /auth/login`, `POST /auth/refresh` rotation & concurrent `401` queue, `GET /auth/sessions`, `POST /auth/logout`, `POST /auth/logout-others`) and live HTTP `400`/`401`/`403`/`409`/`429` responses.
  - Live browser visual verification across EN/AR, RTL/LTR, and Light/Dark/System themes.
---

## Stage 9 — MascotLoader (Fast Infinite Running Mascot Loader)

### 1. Component Architecture & Assets
- **Assets (`src/assets/mascot/Meshwari_frame_01.svg` – `Meshwari_frame_12.svg`)**: All 12 original white Meshwari mascot SVG frames preserved unmodified with transparent backgrounds and normalized to a consistent `3:2` aspect box (`object-fit: contain`) via CSS.
- **Preloader (`src/components/shared/mascot-loader/mascot-frames.js`)**: Exports `MASCOT_FRAMES` and an idempotent `preloadMascotFrames()` helper using `Image()` with `decoding="async"` to prevent frame flickering.
- **Component (`src/components/shared/mascot-loader/mascot-loader.jsx`)**: Exports memoized `MascotLoader` (`React.memo`) so unrelated parent re-renders never restart the CSS animation.
  - **Props**:
    - `isLoading` (`boolean`, default `true`): Starts the infinite loader when `true`; unmounts and stops all animations when `false`.
    - `size` (`'small' | 'medium' | 'large'`, default `'medium'`): Scales track height (`h-12`, `h-16`, `h-20`), max width (`220px`, `300px`, `380px`), mascot box (`66×44`, `90×60`, `114×76`), and message typography.
    - `message` (`string`, optional): Localized loading label rendered below the track and used for `aria-label` (falls back to `common:actions.loading`).
    - `className` (`string`, optional): Additional wrapper styling.

### 2. Animation & Color Transition Behavior (`src/index.css`)
- **Infinite Non-Progress Track (`.msw-mascot-track`)**: Uses `container-type: inline-size` and `overflow: hidden` with `dir="ltr"` isolated on the track so the mascot always enters completely off-screen left (`translate3d(-100%, -50%, 0)`), runs linearly across the full width, exits completely off-screen right (`translate3d(100cqw, -50%, 0)`), and repeats seamlessly without representing percentage or progress.
- **Synchronized Background Wipe (`.msw-mascot-wipe`)**: Transitions the track behind the mascot from **Deep Pine (`#182E2C`)** to **Fresh Lime (`#A4C639`)** using a synchronized `1.4s linear infinite` GPU-composited `transform` + soft `44px` leading gradient edge, fading smoothly back to `#182E2C` (`91% → 100%`) as the mascot's trailing transparent padding exits the right edge to avoid any reset flash.
- **12-Frame Sprite Cycle (`.msw-mascot-frame`)**: Pure-CSS `0.75s steps(1, end) infinite` (`16 FPS`) staggered via `--msw-frame-index` with zero JS intervals or per-frame React state updates, plus a subtle `drop-shadow` for crisp white mascot legibility over `#A4C639`.
- **Accessibility & Localization**: Exposes `role="status"`, `aria-live="polite"`, `aria-busy="true"`, respects `prefers-reduced-motion: reduce` (via both `useReducedMotion()` and CSS media query, rendering Frame 01 statically centered on `#182E2C`), works across Light/Dark/System themes, and preserves EN LTR / AR RTL message alignment while keeping the track run left-to-right.

### 3. Integration Points
- **Assistant Workspace**: `ActiveSessionsModal` (`src/pages/assistant-profile-settings-page/sections/security-section/components/active-sessions-modal.jsx`, driven by React Query `sessionsQuery.isLoading`) and `ActiveTaskPage` (`src/pages/active-task-page/active-task-page.jsx`).
- **Customer Workspace**: `ServiceSelectionLoading` (`src/components/shared/service-selection-modal/components/service-selection-states.jsx`), `FindAssistantsPage` `ResultsSection` (`src/pages/find-assistants-page/sections/results-section/results-section.jsx`), and `PaymentCompleteLoadingState` (`src/pages/payment-complete-page/sections/state-views/payment-complete-states.jsx`).
- **Admin Dashboard**: No Admin Dashboard pages exist in `src/pages/` yet (only `ADMIN` role guards in `ProtectedRoute`); `MascotLoader` is placed in `src/components/shared/mascot-loader/` ready for direct reuse when Admin pages are added.

### 4. Stage 9 Verification & Limitations
- **Verified in Sandbox**: 12/12 SVG files byte-identical to `SVG.zip`; `node --input-type=module --check` passed on all 70 `.js` files; 287 source files audited with 0 broken local imports; `src/index.css` braces balanced (`142 open / 142 close`); 0 physical directional Tailwind classes in new/modified JSX; EN/AR `common:actions.loading` parity verified.
- **Unverified in Offline Sandbox**: `npm install`, `npm run lint`, `npm run build` (`vite build`), and live browser visual/FPS/multi-viewport QA across EN/AR × Light/Dark/System themes and `prefers-reduced-motion` could not run because `node_modules/` is not bundled and outbound network / `npm install` are disabled.
---

## Admin Dashboard Application (`src/apps/admin/`)

### 1. Architecture & Isolation
- **Same Repository, Separate Application**: The Admin Dashboard is implemented as an isolated sub-application under `src/apps/admin/` and mounted at `/admin/*` from `src/app/appRoutes.jsx` via `AdminApp` (`src/apps/admin/admin-app.jsx`).
- **Zero Duplication of Core Infrastructure**: Reuses the root `ThemeProvider` (Light/Dark/System), `QueryClientProvider`, `i18next` (EN/AR + RTL/LTR), `src/index.css` semantic tokens, `useAuthStore`, `apiClient` (Axios + single-flight `refreshAccessToken`), and shared UI primitives (`BrandLogo`, `ThemeToggle`, `LanguageSwitcher`, `Button`, `Card`, `Badge`, `Modal`, `EmptyState`).

### 2. Entry Points & Routing (`src/apps/admin/admin-routes.jsx`, `src/constants/route-name.js`)
- `ROUTES.ADMIN_LOGIN` (`/admin/login`) — Protected by `AdminGuestRoute`. Authenticates via `POST /auth/login` and strictly requires `user.role === 'ADMIN'` (non-admin sessions are cleared and rejected). Public registration does not support `ADMIN`.
- `ROUTES.ADMIN_UNAUTHORIZED` (`/admin/unauthorized`) — Shown to authenticated `CLIENT` or `ASSISTANT` users attempting to access admin routes.
- Protected by `AdminProtectedRoute` (redirects unauthenticated users to `/admin/login`, non-ADMIN users to `/admin/unauthorized`):
  - `ROUTES.ADMIN_OVERVIEW` (`/admin/overview`) — `OverviewPage`
  - `ROUTES.ADMIN_REQUESTS` (`/admin/requests`) — `RequestsBookingPage`
  - `ROUTES.ADMIN_USERS` (`/admin/users`) — `UsersAssistantsPage`
  - `ROUTES.ADMIN_FINANCE_QUALITY` (`/admin/finance-quality`) — `FinanceQualityPage`

### 3. Shared vs. Admin-Specific Components
- **Reused Shared Components**: `BrandLogo`, `ThemeToggle`, `LanguageSwitcher`, `Button`, `Card`, `Badge`, `Modal`, `EmptyState`.
- **Admin-Specific Components (`src/apps/admin/components/` & `layouts/`)**:
  - `AdminLayout` + `AdminHeaderProvider` (`src/apps/admin/layouts/admin-layout/`) — Fixed/collapsible sidebar, dynamic breadcrumb + contextual header actions, admin profile popover, and responsive mobile drawer.
  - `AdminProtectedRoute`, `AdminGuestRoute`, `AdminSessionsModal`, `AdminKpiCard`, `AdminOperationsSwitcher`, `AdminStatusBadge`, `AdminPagination`.

### 4. Authentication & Session Lifecycle Integration
- Reuses `useLogin`, `useLogout`, `useLogoutOthers`, `useSessions`, `useAuthStore`, `token-storage.js`, and `apiClient` (`src/services/api/client.js`).
- `AuthFailureBridge` (`src/app/app.jsx`) and `client.js` route expired sessions on `/admin/*` to `/admin/login` while keeping `/login` for the main application.

### 5. Backend Integration Map
| Feature | Endpoint | Status |
| --- | --- | --- |
| Admin login | `POST /auth/login` | Available (Integrated) |
| Token refresh | `POST /auth/refresh` | Available (Integrated via `apiClient`) |
| Current sessions | `GET /auth/sessions` | Available (Integrated in `AdminSessionsModal`) |
| Logout | `POST /auth/logout` | Available (Integrated) |
| Logout other sessions | `POST /auth/logout-others` | Available (Integrated in `AdminSessionsModal`) |
| Block user | `PATCH /auth/block/:id` | Available (Integrated in `UsersAssistantsPage`) |
| Unblock user | `PATCH /auth/unban/:id` | Available (Integrated in `UsersAssistantsPage`) |
| Overview statistics | Not provided | Pending (Explicit placeholder data in `admin-placeholder-data.js`) |
| Users listing | Not provided | Pending (Explicit placeholder data + Direct User ID Moderation modal) |
| Assistants listing | Not provided | Pending (Explicit placeholder data) |
| Requests & bookings | Not provided | Pending (Explicit placeholder data; read-only detail modal, no fake mutations) |
| Finance & settlements | Not provided | Pending (Explicit placeholder data) |
| Quality & ratings | Not provided | Pending (Explicit placeholder data) |

### 6. Build & Verification Results
- **Verified in Sandbox**:
  - `node --check` passed on all 73 `.js` files.
  - Relative import audit passed across all 305 `.js`/`.jsx` source files with 0 broken imports.
  - `en/admin.json` and `ar/admin.json` parsed cleanly with 274/274 matching translation keys.
  - 0 physical directional Tailwind classes (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left-`, `text-right-`) in `src/apps/admin/`.
- **Unverified in Offline Sandbox**: `npm install`, `npm run lint`, `npm run build` (`vite build`), and live browser runtime/API QA could not execute because `node_modules/` is not bundled and outbound network / `npm install` are disabled in the sandbox.

---

## Admin Dashboard Motion & Animation Enhancement (Stage 10)

### 1. Motion Architecture & CSS Utilities (`src/index.css`)
- **Tokens**: `--msw-motion-fast` (`160ms`), `--msw-motion-base` (`220ms`), `--msw-motion-slow` (`320ms`), `--msw-ease-out` (`cubic-bezier(0.2, 0.75, 0.25, 1)`).
- **Reusable Classes**:
  - `.msw-admin-page-enter`: Subtle `220ms` fade + `8px` upward entrance on route changes (`<div key={location.pathname} className="... msw-admin-page-enter">` in `AdminLayout`).
  - `.msw-admin-card` & `.msw-admin-card-enter`: Subtle hover lift (`-2px`), shadow elevation, border transition, and staggered card entrance (`--msw-stagger-idx`).
  - `.msw-dropdown-enter`, `.msw-overlay-fade`, `.msw-drawer-slide-in` (RTL-aware), `.msw-modal-backdrop-enter`, `.msw-modal-panel-enter`, `.msw-banner-enter`, `.msw-tooltip-enter`.
  - `.msw-chart-line-draw`, `.msw-chart-area-fade`, `.msw-bar-grow` (RTL-aware `transform-origin`), `.msw-table-enter`.
- **Accessibility & Theme Parity**: All animations use GPU-composited `transform`/`opacity`/`clip-path`, respect `@media (prefers-reduced-motion: reduce)` and `useReducedMotion()`, adapt automatically to Light/Dark semantic tokens, and mirror cleanly in Arabic RTL.

### 2. Components & Scoped Overview SVG/Wash Removal
- **`AnimatedNumber` (`src/apps/admin/components/animated-number.jsx`)**: One-time `requestAnimationFrame` count-up (`520ms` ease-out cubic) preserving exact prefix/suffix/decimal formatting; guards against repeat runs on unrelated re-renders and disables immediately under `useReducedMotion()`.
- **`AdminKpiCard` (`src/apps/admin/components/admin-kpi-card.jsx`)**: Added `showCornerWash = true`, `animateIndex`, and `animateValue = false`, plus subtle icon hover scale.
- **Scoped Overview Card Update (`src/apps/admin/pages/overview/overview-page.jsx`)**: Passed `showCornerWash={false}` exclusively on the 4 Overview KPI cards so the decorative corner circle is removed on Overview only, leaving `RequestsBookingPage`, `UsersAssistantsPage`, `FinanceQualityPage`, customer, and assistant pages untouched.
- **Shared Primitives (`src/components/ui/button.jsx`, `src/components/ui/modal.jsx`)**: Added subtle `active:scale-[0.985]` press feedback on `Button` and fade/scale-in transitions on `Modal`.

### 3. Stage 10 Verification
- **Verified in Sandbox**: ESLint v6.4.0 static check (`0` errors across `src/apps/admin/`, `button.jsx`, `modal.jsx`), `src/index.css` brace balance (`200 open / 200 close`), `0` physical directional Tailwind classes in `src/apps/admin/`, `0` broken relative imports, and `showCornerWash={false}` scoped exclusively to `OverviewPage`.
- **Not Executed in Offline Sandbox**: `npm run lint` (ESLint v10 flat config), `npm run build` (`vite build`), and live browser QA (`node_modules/` absent and outbound network disabled).


---

## Stage 11 — Full NestJS Backend API Integration (Postman Contract)

### 1. API Client, Environment & Money Formatting
- **Environment**: `VITE_API_BASE_URL=https://mushari-production.up.railway.app` in `.env` and `.env.example`, read centrally in `src/services/api/client.js`.
- **Multipart `FormData` Support (`src/services/api/client.js`)**: Request interceptor deletes `Content-Type` when `config.data instanceof FormData` so Axios/browser generates the `multipart/form-data; boundary=...` header for `POST /verification`, `POST /tasks/:id/proofs`, and `POST /payments/tasks/:taskId`.
- **Response & Blob Helpers (`src/services/api/response-utils.js`, `src/hooks/use-protected-image.js`)**: Standardized `{ success: true, data }` unwrapping, array/paginated list normalization (`normalizePaginatedResponse`), and authenticated `Blob` object URL fetching for `GET /verification/:id/file?kind=...` and `GET /payments/:id/proof`.
- **Integer Cents Formatting (`src/i18n/formatters.js`)**: Added `centsToUnits(cents)` and `formatCents(cents, options)` to convert backend integer cents (`1000 = $10.00`) across all customer, assistant, and admin views.

### 2. Centralized API Services & React Query Conventions
- **Query Keys (`src/services/api/query-keys.js`)**: Centralized `QUERY_KEYS` factory with filter/pagination parameters included in every list key.
- **API Services (`src/services/api/` & `src/apps/admin/services/`)**:
  - `auth.api.js`: Updated `POST /auth/register` to send `{ firstName, lastName, phone, password, role }` per Postman contract; `auth-store.js` and `token-storage.js` normalize `firstName`/`lastName`/`fullName`.
  - `users.api.js`: `GET /users/me`, `PATCH /users/me`, `PATCH /users/me/password`, `GET /users`, `GET /users/:id`.
  - `categories.api.js`: `GET /categories`, `GET /categories/:id`, `GET /categories/all`, `POST /categories`, `PATCH /categories/:id`, `DELETE /categories/:id`.
  - `assistants.api.js`: `PATCH /assistants/me`, `PUT /assistants/me/services`, `GET /assistants/me/services`, `PUT /assistants/me/availability-slots`, `GET /assistants/me/availability-slots`, `PATCH /assistants/me/availability`, `GET /assistants`, `GET /assistants/:id`.
  - `verification.api.js`: `POST /verification`, `GET /verification/me`, `GET /verification`, `GET /verification/:id/file`, `PATCH /verification/:id/approve`, `PATCH /verification/:id/reject`, `PATCH /assistants/:id/verify`.
  - `tasks.api.js`: Full task lifecycle (`POST /tasks`, `GET /tasks`, `GET /tasks/:id`, `accept`, `on-the-way`, `start`, `steps`, `expenses` + `approve`/`reject`, `proofs`, `complete`, `approve-completion`, `reject`, `cancel`).
  - `chat.api.js`: `GET /chat/rooms`, `POST /chat/tasks/:id/messages`, `GET /chat/tasks/:id/messages`, `PATCH /chat/tasks/:id/read`.
  - `notifications.api.js`: `GET /notifications`, `GET /notifications/unread-count`, `GET /notifications/preferences`, `PATCH /notifications/preferences`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`.
  - `payments.api.js`: `POST /payments/tasks/:taskId`, `GET /payments`, `GET /payments/:id/proof`, `PATCH /payments/:id/approve`, `PATCH /payments/:id/reject`.
  - `wallet.api.js`: `GET /wallet`, `GET /wallet/transactions`, `POST /wallet/settlements`, `GET /wallet/settlements`, `GET /wallet/settlements/admin`, `PATCH /wallet/settlements/:id/pay`.
  - `reviews.api.js`: `POST /reviews`, `GET /reviews/assistant/:assistantId`.
  - `support-tickets.api.js`: `POST /support-tickets`, `GET /support-tickets`, `GET /support-tickets/:id`, `PATCH /support-tickets/:id/status`.
  - `admin-dashboard.api.js`: `GET /admin/analytics/overview`, `GET /admin/operations/summary`, `GET /admin/operations/requests`, `GET /admin/accounts/summary`, `GET /admin/accounts`, `GET /admin/finance/summary`, `GET /admin/finance/transactions`, `GET /admin/finance/settlements/summary`, `GET /admin/quality`.

### 3. Running Frontend with NestJS Backend
1. Make sure the API at `https://mushari-production.up.railway.app` is available.
2. Ensure `.env` contains `VITE_API_BASE_URL=https://mushari-production.up.railway.app`.
3. Install dependencies and start Vite: `npm install && npm run dev`.
4. See `BACKEND_API_GAPS.md` for frontend features awaiting additional backend endpoints.
