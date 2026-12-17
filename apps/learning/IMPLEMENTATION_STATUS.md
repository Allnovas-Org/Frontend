# Allnova Learning implementation status

## Completed screens

- Public landing, paths/courses marketing, features, how it works, and about pages (existing).
- Sign in, sign up, password recovery, email sent, and create password screens (existing).
- Learner dashboard overview with progress, projects, events, and recommendations (existing).
- Course detail and curriculum with module accordions, instructor/review tabs, bookmark action, and enrollment preview.
- Career learning view with expandable modules, lesson selection, preview player state, resources, and project submission form.
- Saved courses with empty state and cross-route save/remove behavior.
- Community feed, trending, opportunities, showcase, saved posts, events, and mentorship routes.
- Mentorship directory with search, topic filters, and a request form.
- Internship overview and all-opportunities view with search and role filters.
- Learner profile with profile/skill editing, projects, progress, and showcase link.
- Messaging with All/Unread/Pinned/Archived views, conversation search, pin/archive controls, compose flow, and local message sending.
- Earnings overview, transaction view, payout setup, and local payout-method preview.
- Settings sections for Account, Profile, Notifications, Security, Payment & Billing, Preferences, and Help & Support.
- Responsive dashboard navigation, mobile menu, header search routing, and accessible focus states.

## Partially completed screens

- Dashboard activity and community lists use the app's existing demo content; real learner-specific data requires APIs.
- Course curriculum, lesson media, projects, and course enrollment use frontend preview content. The video control is a preview state until lesson media URLs are provided.
- Internship, mentorship, message, earning, profile, and community data are local demonstration content and are not persisted to a backend.
- Preferences currently preview theme selection; app-wide dark theme support is not implemented.
- Account/security controls validate the frontend forms but do not change credentials, sessions, or account state.

## Remaining screens and work

- Tutor dashboard, tutor course management, and tutor analytics: no tutor routes or role-specific surfaces were present in `apps/learning` during this pass.
- Full career-path authoring and learner-specific roadmap data.
- Real course catalogue, enrollment/checkout, lesson media, project storage/review, and certificate integrations.
- Real-time messaging, notifications, mentorship scheduling, internship applications, earnings ledger, and payout processing.
- Persistence and API-backed profile/settings updates.
- The standalone documentation/code-snippet reference was not mapped to an existing Learning route.

## New components and shared modules

- `src/shared/data/learningCatalog.ts` — isolated course preview data shared by course and bookmark pages.
- `src/shared/context/SavedCoursesContext.tsx`, `src/shared/context/savedCoursesContext.ts`, `src/shared/hooks/useSavedCourses.ts` — in-session saved-course state.
- Responsive mobile dashboard menu and revised shell behavior in the shared dashboard layout, sidebar, and navbar.
- Reusable settings card, field, save button, and toggle primitives in the settings page.
- `src/pages/dashboard/internship/all/index.tsx` now implements the pre-existing all-listings screen.

## Modified components and pages

- Dashboard layout, navigation, search, sidebar, and global focus/font rules.
- Dashboard course, career map, bookmark, community mentorship, internship overview/all listings, message, profile, and settings pages.
- Internship preview catalogue and dashboard route registration.
- Community index redirects to its implemented feed instead of showing a placeholder.

## Design references

- The supplied image previews were available in the request and reviewed. No image file was inaccessible.
- The code-snippet/documentation card has no corresponding Learning route identified and remains unimplemented as a standalone screen.

## Backend integration requirements

- Authentication/session context and authorization; current dashboard identity remains a frontend placeholder.
- Courses, modules, lessons, media URLs, enrollment, payments, certificates, and project upload/review.
- User profile and settings persistence, account deletion, password updates, two-factor authentication, and session revocation.
- Notification preferences and delivery.
- Community feed/posts/reactions/saved items, events, mentorship profiles and booking, and internship listings/applications.
- Messaging delivery/read status/attachments and earnings ledger/payout verification.

No new API endpoints were invented. Existing authentication and API integrations were not replaced.

## Known issues

- Learner-facing preview data and controls are not substitutes for backend persistence or payment processing.
- Browser UI automation could not reach the local Vite server from the integrated browser; local HTTP response, TypeScript build, and lint are used for validation.
- `npm ci` reported 3 dependency advisories (1 moderate, 1 high, 1 critical); dependency versions were not changed as part of this UI task.

## Build and testing

- `cd apps/learning && npm run build` — passed after all changes, including mentorship and route updates.
- `cd apps/learning && npm run lint` — passed after all changes, including mentorship and route updates.
- The repository-level workspace build/lint commands were also attempted initially; they ran into dependency/setup and pre-existing `apps/main` validation errors. No files outside `apps/learning` were changed, and app-scoped commands above are the final validation.
- Automated test script: none is defined in `apps/learning/package.json`.
- Local smoke check: `curl --max-time 3 -sS -I http://127.0.0.1:5173/dashboard` — returned HTTP 200. Integrated browser navigation was blocked by the local networking boundary.

## Recommended next steps

1. Connect the existing preview screens to documented Learning APIs without changing the route or auth contracts.
2. Provide tutor role requirements and route designs before adding tutor-specific screens.
3. Add app-wide theme persistence and appropriate dark-theme surfaces if that preference is in scope.
4. Add focused component tests for settings validation, saved courses, and messaging once the app's test tooling is selected.
