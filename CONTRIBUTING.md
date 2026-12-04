# CONTRIBUTING.md --- Meshwari Frontend Engineering Guide

> This document is the working agreement for anyone (developer or AI
> agent) contributing to the Meshwari frontend. Follow the existing
> project conventions and the decisions recorded here. If the
> repository's actual code or package manifest contradicts an assumption
> in this document, inspect the repository and ask before introducing a
> new pattern.

------------------------------------------------------------------------

## 1. Project context

Meshwari (مشواري) is an on-demand errands and personal-assistance
marketplace. It connects customers who need tasks completed with
assistants who can perform those tasks.

The product has two primary user roles:

-   **Customer:** discovers services, creates a request, tracks its
    status, and reviews completed work.
-   **Assistant:** views available requests, accepts a task, updates its
    progress, and manages their profile.

The full product concept also includes administrative operations. The
short project delivery window means the frontend must prioritize a
coherent, demonstrable MVP rather than attempting to implement every
feature of a production marketplace.

### Frontend goals

1.  Deliver the agreed MVP journeys end-to-end.
2.  Keep the code understandable and consistent with the team's
    established React approach.
3.  Make UI work independently of unfinished backend endpoints by using
    temporary mock data behind a replaceable service layer.
4.  Keep shared components reusable without creating abstractions that
    cost more time than they save.
5.  Make each contributor's work reviewable and mergeable.

------------------------------------------------------------------------

## 2. Source-of-truth and decision rules

Use this priority order when instructions conflict:

1.  Explicit decisions approved by the project coach/supervisor or the
    team.
2.  The current repository implementation and package manifest.
3.  This document.
4.  Individual preferences.

Do not silently invent product requirements, API routes, data fields,
authentication behavior, or design decisions.

Before changing an established convention: - identify the concrete
problem; - propose the smallest reasonable change; - explain which
files/features are affected; - obtain agreement from the Frontend Lead.

The Frontend Lead owns frontend architecture and integration decisions.
Product scope and cross-discipline decisions must be agreed with the
relevant team members and, where necessary, the coach/supervisor. A
Frontend Lead must not silently override approved product or design
decisions.

------------------------------------------------------------------------

## 3. Technology choices

The intended frontend stack for this project is:

-   **React** for UI.
-   **Tailwind CSS** for styling.
-   **React Router** for client-side routing.
-   **TanStack React Query** for server state and asynchronous data
    fetching.
-   **Zustand** for genuinely global client-side state (for example,
    authentication state when required).
-   **Axios** for the shared HTTP client.
-   **Lucide React** for icons.
-   **shadcn/ui or the UI primitives already present in the repository**
    where applicable.
-   **class-variance-authority (CVA)** where component variants need a
    consistent variant API.

Important: - Treat this as the agreed working stack, but inspect
`package.json` before using a package. - Do not install a second library
that solves a problem already handled by an existing dependency. - Do
not add Redux, another query library, another router, or a second HTTP
client without explicit approval. - If a listed package is not
installed, tell the Frontend Lead before adding it. - Use the versions
already installed in the project. Do not upgrade dependencies during
feature work unless required and approved.

------------------------------------------------------------------------

## 4. Architecture principles

Use the architecture and separation patterns from the Frontend Lead's
reference React project as the default:

-   Organize routes/pages under `src/pages/`.
-   A page is a composition root for its sections, not a place for every
    implementation detail.
-   Split substantial pages into meaningful sections.
-   Put components used only by one section close to that section.
-   Put truly reusable UI and application-wide components in
    `src/components/`.
-   Keep route names and other stable application constants centralized.
-   Keep shared infrastructure (HTTP client, formatting helpers,
    notifications) in `src/lib/`.
-   Keep global state in `src/store/` only when state is genuinely
    shared across unrelated parts of the app.
-   Keep reusable application hooks in `src/hooks/`; keep
    feature/section-specific hooks close to their feature.
-   Keep API functions separate from React components and hooks.

### Suggested project structure

Adapt this structure to the actual repository. Do not recreate folders
that are unnecessary for the agreed MVP.

``` text
src/
├── app/
│   ├── app.jsx
│   └── appRoutes.jsx
│
├── components/
│   ├── ui/
│   ├── shared/
│   └── [shared-component-name]/
│
├── constants/
│   └── route-name.js
│
├── hooks/
│
├── layouts/
│   ├── public-layout/
│   ├── customer-layout/
│   └── assistant-layout/
│
├── lib/
│   ├── api-client.js
│   ├── format.js
│   └── notify.js
│
├── pages/
│   ├── landing-page/
│   │   ├── landing-page.jsx
│   │   └── sections/
│   │       └── [section-name]/
│   │           ├── [section-name].jsx
│   │           └── components/
│   │
│   ├── auth-page/
│   ├── customer-dashboard-page/
│   ├── create-request-page/
│   ├── bookings-page/
│   ├── booking-details-page/
│   ├── assistant-dashboard-page/
│   ├── task-details-page/
│   ├── active-task-page/
│   └── profile-page/
│
├── store/
└── main.jsx
```

The tree is a guide, not a requirement to create empty folders. Match
the repository's existing naming and file conventions where they are
already established.

### Example: page with sections

``` text
home-page/
├── home-page.jsx
└── sections/
    ├── hero-section/
    │   ├── hero-section.jsx
    │   └── components/
    │       ├── hero-image/
    │       └── hero-text/
    └── featured-services-section/
        ├── featured-services-section.jsx
        └── components/
```

Use this pattern when a page has distinct sections with meaningful
internal complexity. A small page with one simple form does not need
artificial section folders.

------------------------------------------------------------------------

## 5. File and naming conventions

Follow these conventions consistently:

  Item                    Convention                     Example
  ----------------------- ------------------------------ -------------------------
  Folders                 kebab-case                     `booking-details-page/`
  Component files         kebab-case                     `booking-card.jsx`
  React component names   PascalCase                     `BookingCard`
  Custom hooks            `use-` prefix                  `use-get-bookings.js`
  Constants               descriptive kebab-case         `route-name.js`
  Zustand stores          `use-` prefix                  `use-auth.js`
  API modules             feature-local `api/` folder    `booking-api.js`
  Data files              feature-local `data/` folder   `booking-data.js`

Additional rules: - Use `.jsx` for files containing JSX. - Use `.js` for
plain JavaScript modules unless the repository consistently uses another
convention. - Use clear, specific names. Avoid vague names such as
`data.js`, `helper.js`, or `common.jsx` when a more precise name is
possible. - Do not rename existing files or folders merely to satisfy
personal preference. - Avoid inconsistent spellings and casing in
imports. Import paths must match the real path exactly.

------------------------------------------------------------------------

## 6. Component design

### Component responsibilities

-   **Page component:** composes the page's sections and connects
    route-level data/state.
-   **Section component:** represents a meaningful region of a page.
-   **Section-local component:** used only inside that section.
-   **Shared component:** reused by multiple unrelated pages/features or
    represents a stable design-system primitive.
-   **UI primitive:** generic control such as Button, Input, Badge,
    Dialog, or Tabs.

### Reuse rules

Extract a component when at least one of these is true: - it is used in
more than one place; - it has a clear independent responsibility; - it
contains enough logic or markup to make its parent difficult to
understand; - it has its own meaningful variants or interaction
behavior.

Do not: - create a component for every wrapper or single HTML element; -
build a large design system before the required screens exist; - move a
component to the global folder when it is only used by one feature; -
create multiple slightly different copies of the same Button, Input,
Card, or Status Badge.

### Props and variants

-   Keep props explicit and small.
-   Prefer composition over many boolean props.
-   Use CVA only when there are real variants to manage.
-   Keep visual variants consistent across the application.
-   Avoid embedding API calls inside presentational components.

------------------------------------------------------------------------

## 7. Page and feature organization

For a feature with API operations, hooks, data, and sections, use a
local structure such as:

``` text
booking-details-page/
├── booking-details-page.jsx
├── api/
│   └── booking-api.js
├── hooks/
│   └── use-get-booking-by-id.js
├── data/
│   └── booking-details-data.js
└── sections/
    └── booking-details-section/
        ├── booking-details-section.jsx
        └── components/
```

Use only the folders the feature needs. For example: - A static landing
page may need only its page file and sections. - A page that fetches
bookings may need `api/` and `hooks/`. - A complex form may need
section-local components and validation utilities.

Keep feature code close to the feature. Avoid creating global folders
for every small helper.

------------------------------------------------------------------------

## 8. Data fetching and API organization

Use a clear separation:

1.  **API function:** performs the HTTP request and returns the relevant
    response data.
2.  **React Query hook:** manages loading, error, caching, refetching,
    and mutations.
3.  **Page/section:** consumes the hook and renders UI.
4.  **Presentational component:** receives data through props and
    renders it.

### Example pattern

``` js
// booking-api.js
import apiClient from "@/lib/api-client";

export const getBookings = async (params) => {
  const response = await apiClient.get("/bookings", { params });
  return response.data;
};
```

``` js
// use-get-bookings.js
import { useQuery } from "@tanstack/react-query";
import { getBookings } from "../api/booking-api";

export const useGetBookings = (params) => {
  return useQuery({
    queryKey: ["bookings", params],
    queryFn: () => getBookings(params),
  });
};
```

These are illustrative patterns only. The actual endpoint, response
shape, query keys, and parameters must come from the backend agreement.
Do not copy the sample endpoint as if it were confirmed.

### HTTP client

-   Use one shared Axios instance in `src/lib/api-client.js`.
-   Keep base URL configuration in one place.
-   Read environment-specific values from the project's existing
    environment configuration.
-   Never hardcode secrets, private keys, tokens, or credentials.
-   Keep interceptors centralized.
-   Do not create a new Axios instance inside each page or component.
-   Do not add authorization headers manually in many different files.

### Backend coordination

Before integrating an endpoint, agree with Backend on: - HTTP method and
path; - request parameters/body; - success response shape; - error
response shape; - authentication requirements; - role/permission
requirements; - status codes; - expected readiness date.

Do not guess API contracts. Record agreed contracts in a shared document
or in the relevant API module comments.

------------------------------------------------------------------------

## 9. Mock data and backend delays

Frontend work must not stop while backend endpoints are being
implemented.

When an API is not ready:

1.  Ask Backend for the expected request/response contract.
2.  Create temporary mock data that follows the agreed contract.
3.  Keep mock data separate from components.
4.  Keep the API function boundary in place.
5.  Replace the mock implementation with the real API call when it
    becomes available.
6.  Remove temporary mocks or clearly isolate them before final
    delivery.

Do not: - mix hardcoded mock objects into JSX; - pretend a mock response
is a real backend response; - create fake payment success or fake
identity verification without clearly marking it as a demo; - silently
change data structures when the backend implementation arrives.

------------------------------------------------------------------------

## 10. State management

Use the smallest state-management tool that fits the state.

### React local state

Use `useState` for state that belongs to one component or a small local
subtree: - open/closed modal; - current step in a request form; -
selected tab; - temporary form values.

### TanStack React Query

Use React Query for server state: - services; - bookings; - task
offers; - booking details; - assistant task lists; - mutations such as
creating a request or updating task status.

Do not copy server data into Zustand just to make it globally
accessible.

### Zustand

Use Zustand only for genuinely shared client-side state, such as: -
authenticated user/session presentation state, if required by the agreed
auth implementation; - small global UI state only when multiple distant
parts of the app need it.

Avoid turning Zustand into a store for every page's fetched data.

### URL state

Use route parameters or search parameters when state should be linkable
or survive refresh, such as a booking ID or selected filter where
appropriate.

------------------------------------------------------------------------

## 11. Routing and layouts

-   Keep route definitions centralized in `src/app/appRoutes.jsx` (or
    the equivalent existing app route file).
-   Keep route path constants in `src/constants/route-name.js`.
-   Use layouts to share navigation and page structure between related
    routes.
-   Separate public, customer, and assistant layouts when their
    navigation or access requirements differ.
-   Protect role-specific routes using a consistent route guard.
-   Do not duplicate route strings throughout components.
-   Handle unknown routes with a Not Found page.
-   Do not assume authentication or role behavior until the backend/auth
    contract is agreed.

Illustrative route groups:

``` text
Public:
- Landing
- Login / Sign Up

Customer:
- Dashboard
- Create Request
- My Bookings
- Booking Details
- Profile

Assistant:
- Dashboard
- Task Details
- Active Task
- Profile
```

The exact route paths must be agreed and centralized.

------------------------------------------------------------------------

## 12. Styling and visual identity

### Styling rules

-   Use Tailwind CSS for layout, spacing, typography, color, responsive
    behavior, and states.
-   Prefer the existing design tokens and shared UI components.
-   Avoid adding a second styling system.
-   Avoid long, repeated class strings when a component or shared
    variant would make the code clearer.
-   Keep responsive behavior in mind from the beginning.
-   Ensure interactive states are visible: hover, focus, active,
    disabled, loading, and error.
-   Do not use arbitrary values when an existing token or shared value
    already fits.

### Meshwari brand reference

The supplied Meshwari Visual Identity System specifies:

  Token        Value       Role
  ------------ ----------- ---------------
  Deep Teal    `#006D67`   Primary
  Fresh Lime   `#A4C639`   Secondary
  Pure White   `#FFFFFF`   Light neutral
  Dark Pine    `#182E2C`   Dark neutral

Typography: - **Outfit:** primary English geometric sans serif;
headlines, wordmark, campaign titles. - **Fira Sans:** secondary English
humanist sans serif; body copy, navigation, buttons, captions. -
**Alexandria:** Arabic typeface for headlines, body copy, and interface
text.

Recommended Arabic weights in the brand sheet: - 400 Regular for body
text. - 500 Medium for buttons. - 700 Bold for headlines.

Install/load the named font families for final UI rather than relying on
specimen substitutes. Use the supplied brand guide as the source of
truth. Do not introduce a new font or replace brand colors without
agreement.

### Accessibility and usability

-   Use semantic HTML elements.
-   Inputs must have labels.
-   Buttons must have clear accessible names.
-   Maintain visible keyboard focus.
-   Do not communicate status by color alone.
-   Ensure sufficient contrast, especially for lime text on white
    backgrounds.
-   Support keyboard interaction for dialogs, menus, and forms.

------------------------------------------------------------------------

## 13. Forms and validation

-   Keep form state and validation understandable.
-   Use consistent labels, help text, and error messages.
-   Validate required fields and basic formats.
-   Show loading/disabled states during submission.
-   Prevent accidental duplicate submissions.
-   Preserve entered values when a recoverable error occurs.
-   Do not claim that a request, payment, or registration succeeded
    unless the operation actually succeeded.
-   Do not collect sensitive payment or identity data unless the
    approved backend flow explicitly requires it and the implementation
    is secure.

For a multi-step request form: - keep the steps explicit; - preserve
values when moving between steps; - validate the current step before
proceeding; - provide a clear review/submit step only if required by the
agreed MVP.

------------------------------------------------------------------------

## 14. Error, loading, and empty states

Every data-driven screen should consider:

-   initial loading;
-   success with data;
-   success with no data;
-   request error;
-   retry behavior where appropriate;
-   disabled or unavailable actions.

Use shared components for recurring states when useful, such as: -
`LoadingState`; - `EmptyState`; - `ErrorState`; - `OfflineBanner`; -
toast/notification utilities already present in the project.

Do not leave blank screens when a request is loading or fails.

------------------------------------------------------------------------

## 15. Git workflow and collaboration

Use a branch per task or feature. Examples:

``` text
main
├── feature/landing-page
├── feature/auth-page
├── feature/customer-dashboard
├── feature/create-request
├── feature/booking-details
├── feature/my-bookings
├── feature/assistant-dashboard
├── feature/task-details
└── feature/active-task
```

Workflow: 1. Start from the latest agreed base branch. 2. Create a
descriptive feature branch. 3. Keep commits focused and meaningful. 4.
Pull/rebase the latest shared changes before integration when
appropriate. 5. Open a Pull Request or request a review before merging.
6. Resolve conflicts carefully; do not overwrite another contributor's
work without coordination. 7. Test the merged result.

Commit message examples:

``` text
feat: add customer request form
feat: implement assistant task dashboard
fix: handle empty booking list
refactor: extract shared status badge
style: improve mobile navigation
```

### File ownership

-   Each task must have one clear owner.
-   Agree on shared files before editing them.
-   Avoid having both developers edit the same page or shared
    configuration simultaneously.
-   The Frontend Lead reviews architecture, integration, and
    cross-feature changes.
-   A review should identify concrete issues and explain the required
    change; it should not become a rewrite based only on personal
    preference.

------------------------------------------------------------------------

## 16. Frontend task definition and Definition of Done

A task is not complete merely because the page appears in the browser.

Before starting, every task should identify: - page/feature owner; -
Figma frame or approved design reference; - expected behavior; -
required data and API contract; - route and access role; -
dependencies; - acceptance criteria.

A task is complete when:

-   [ ] The required behavior is implemented.
-   [ ] The UI follows the approved design and Meshwari identity.
-   [ ] The page works at the agreed responsive breakpoints.
-   [ ] Loading, error, and empty states are handled where relevant.
-   [ ] No avoidable console errors or warnings remain.
-   [ ] No broken links or dead buttons remain.
-   [ ] The code follows this guide and existing project conventions.
-   [ ] No secrets or credentials are committed.
-   [ ] The feature has been tested locally.
-   [ ] The change is committed and ready for review.

If a requirement cannot be completed, report it explicitly. Do not mark
incomplete work as done.

------------------------------------------------------------------------

## 17. MVP scope and delivery discipline

The complete product screen inventory currently describes a much larger
product than the short delivery window can reasonably support. Treat the
approved MVP scope as the implementation target, not the full future
product inventory.

The current proposed MVP grouping is:

### Customer journey

1.  Landing Page.
2.  Login / Sign Up.
3.  Customer Dashboard.
4.  Create Request.
5.  Booking Details.
6.  My Bookings.

### Assistant journey

7.  Assistant Dashboard.
8.  Task Details.
9.  Active Task.
10. Assistant Profile.

### Shared

11. Notifications (may be integrated into an existing layout/dashboard
    if appropriate).
12. Profile / Settings (may be combined with the relevant role profile).

This is a proposed scope, not an independently approved product
requirement. Confirm it with the team and coach/supervisor before
treating it as final.

### Features to simplify or defer if not required for the demo

-   full password recovery and verification flows;
-   real payment processing;
-   live maps and real-time tracking;
-   real-time chat;
-   identity verification;
-   full dispute management;
-   complex finance/settlement management;
-   comprehensive admin dashboard.

Do not remove a required business capability without approval. A
capability may be represented by a simpler screen state or demo flow if
that is agreed and clearly disclosed.

### Delivery principle

Prioritize one complete vertical journey over many disconnected screens:

Customer creates a request → assistant sees it → assistant accepts it →
assistant updates task status → customer sees completion.

A small, integrated, reliable flow is more valuable for the demo than a
large collection of unfinished pages.

------------------------------------------------------------------------

## 18. Working agreement between Frontend Lead and Frontend Developer

The Frontend Lead is responsible for: - maintaining the frontend
architecture; - agreeing shared conventions; - setting up routing and
shared infrastructure; - coordinating API contracts with Backend; -
reviewing integration and cross-feature changes; - resolving frontend
technical conflicts; - communicating blockers early.

The second Frontend Developer is responsible for: - owning assigned
pages/features; - following the agreed structure and conventions; -
using shared components rather than creating competing versions; -
communicating blockers early; - testing their own work; - submitting
reviewable changes.

The Frontend Lead should provide: - one small working example of the
expected folder structure; - clear task descriptions and acceptance
criteria; - access to the approved Figma frames and API contracts; -
timely code review and feedback.

The Frontend Developer should not be expected to guess the architecture.
Ask when a convention or API contract is unclear.

Both developers should: - communicate respectfully; - avoid changing
shared design or architecture decisions unilaterally; - document
important decisions; - help unblock each other without silently taking
ownership of another person's work.

------------------------------------------------------------------------

## 19. Instructions specifically for AI coding agents

When acting as an AI coding agent in this repository:

1.  **Inspect before editing.** Read `package.json`, the existing source
    tree, route setup, shared components, API client, and relevant
    feature files before proposing or changing architecture.
2.  **Follow the repository.** Reuse existing patterns instead of
    generating a new architecture.
3.  **Do not invent dependencies.** Check whether a package is installed
    before importing or recommending it.
4.  **Do not invent APIs.** Use only backend endpoints and data
    contracts supplied by the team. If they are missing, ask or use
    isolated mock data.
5.  **Respect ownership.** Do not rewrite unrelated files or another
    developer's feature.
6.  **Keep changes scoped.** Implement the requested task and avoid
    opportunistic refactors.
7.  **Preserve working behavior.** Do not remove existing features,
    routes, styles, or state handling without a clear reason and
    approval.
8.  **Use the design reference.** Follow the approved Figma frame and
    Meshwari visual identity. If the design is missing or ambiguous, ask
    rather than fabricate a substantially different UI.
9.  **Use the agreed stack.** React, Tailwind, React Router, TanStack
    Query, Zustand, and Axios are the intended tools, subject to what is
    actually installed in the repository.
10. **Separate concerns.** Keep API functions, query hooks, page
    composition, and presentational components separate.
11. **Avoid overengineering.** Do not add abstractions, folders,
    providers, or generic components without a concrete need.
12. **Make responsive UI.** Consider mobile and desktop layouts for
    every user-facing page.
13. **Handle states.** Include loading, error, empty, disabled, and
    success states as appropriate.
14. **Verify your work.** Run the available lint/build/test commands
    when possible and report exactly what passed or failed.
15. **Summarize changes.** At the end, list files changed, behavior
    implemented, assumptions made, verification performed, and any
    remaining blockers.

### Agent response format

After completing a task, report:

-   **Implemented:** what changed.
-   **Files:** important files created or modified.
-   **Architecture:** any relevant structural decisions.
-   **API/data:** real endpoints used or mocks introduced.
-   **Verification:** commands/tests run and their results.
-   **Blockers/assumptions:** anything requiring human confirmation.

------------------------------------------------------------------------

## 20. Final principle

The goal is not to maximize the number of files, components,
abstractions, or screens.

The goal is to deliver a coherent Meshwari experience with clean,
maintainable React code, using the team's agreed tools and architecture,
within the available time.

When speed and architecture appear to conflict: - preserve the core
separation of concerns; - simplify the implementation; - avoid
unnecessary abstraction; - never sacrifice correctness or conceal
incomplete behavior.

**Build only what the agreed MVP needs, but build it in a way the team
can understand, review, and maintain.**
