# Allnova Learning implementation status

## Tutor experience added

- Signup now begins with a required Student/Tutor role choice and validates matching passwords. Tutor signup leads to a frontend onboarding preview; Student signup retains the existing dashboard flow.
- Tutor routes are isolated under `/tutor/*` behind a frontend-only role guard. The selected role is held in React memory and is cleared on sign out; it is not authentication or authorization.
- Added a Tutor dashboard shell with responsive navigation and dedicated dashboard, courses, learning paths, students, assessments, submissions/grading preview, messages, community, reviews, earnings, withdrawals, profile, settings, and onboarding screens.
- Added a seven-step course builder and nine-step learning-path builder, including editable local draft fields, curriculum/stage controls, readiness previews, and path-name prefill from the Manage path action.
- Assessment questions can be added, edited, selected for correct answer, and removed in local draft state. Course and path thumbnails validate image type and a 5 MB maximum; lesson media selections are local only.

## Existing Student experience

- Existing Student dashboard, learning, course, community, mentorship-directory, internships, messaging, profile, earnings, and settings routes remain in place.
- Existing learner data and interactions remain frontend previews and are not persisted to a backend.

## Routes

Tutor routes include `/tutor/dashboard`, `/tutor/courses`, `/tutor/courses/new`, `/tutor/courses/:courseId/edit`, `/tutor/paths`, `/tutor/paths/new`, `/tutor/students`, `/tutor/assessments`, `/tutor/submissions`, `/tutor/submissions/:submissionId`, `/tutor/messages`, `/tutor/community`, `/tutor/reviews`, `/tutor/earnings`, `/tutor/withdrawals`, `/tutor/profile`, `/tutor/settings`, and `/tutor/onboarding`.

## Preview-only boundaries and backend requirements

- There are no connected authentication, session, role authorization, or Tutor APIs. Reloading clears the selected signup role; backend session/role checks are required before treating Tutor routes as protected.
- Course/path publishing, resource uploads, messaging, reviews, grading, student records, earnings, withdrawals, and payout actions do not contact services or persist data. File selections do not upload file contents.
- Production integration requires documented authentication and authorization contracts, Tutor/course/path APIs, media storage, assessment/grading, messaging/notifications, and payment/payout services. No API endpoints were invented.
- Mentorship management and live-session scheduling are not implemented; the available designs did not make their expected scope clear. A number of supplied Community screenshots could not be visually rendered in the available image viewer, so not all designs could be reviewed.

## Build and testing

- `npm run build --workspace=apps/learning` — passed.
- `npm run lint --workspace=apps/learning` — passed.
- `apps/learning/package.json` defines no automated test script.
- `git diff --check` — passed.
- Browser smoke tests were attempted, but the integrated browser could not connect to the local Vite server, and the server was no longer reachable on `127.0.0.1:5173`; signup, navigation, and mobile behavior were not browser-verified.

## Scope

Changes are limited to `apps/learning`. No commit, push, merge, or deployment was performed.
