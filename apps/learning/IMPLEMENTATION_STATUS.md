# Allnova Learning implementation status

## Student Community redesign

### Design-to-route checklist

- **Feed** — Desktop 7 is the empty shell; Desktop 16–23 show Design, Development, AI, Writing, Freelancing, Startups, Remote and Learning filter states at `/dashboard/community/feed`. The existing populated feed is retained, with a tighter bordered-card layout, category filtering, search and an empty-result state.
- **Saved** — Desktop 14 maps to `/dashboard/community/saved`; saved items now share state with the feed and Trending instead of using a disconnected duplicate list.
- **Trending** — Desktop 10 maps to `/dashboard/community/trending`; category filtering, topic summary and feed interactions are available.
- **Opportunities** — Desktop 11 maps to `/dashboard/community/opportunities`; the featured and recent lists remain, filters now work, and Apply explains the disconnected service.
- **Showcase** — Desktop 12 maps to `/dashboard/community/showcase`; editor picks, featured work and the project grid remain, with bordered cards and the revised composer.
- **Events** — Desktop 15 maps to `/dashboard/community/events`; filters work and registration controls explain that no request is sent.
- **Mentorship** — all Student screenshots include the navigation entry, but no detailed mentorship screen was supplied. The existing `/dashboard/community/mentorship` preview and request form are retained without asserting visual fidelity to an unavailable design.
- **Composer** — Frame 1618870357 shows the author, audience and photo-based composer; Frames 1618870368 and 1618870369 show group and audience choices. The old type-selection composer has been replaced with a responsive local-preview composer and image selection.

### Design classification and ambiguities

- All 22 supplied images were reviewed: Desktop 7, 10–12, 14–23 are Student Community screens or feed states; the three Frame images are composer/audience/group details. The four `Property 1` upload states are generic upload component examples, without enough context to establish their association with Student Community; no simulated upload progress or success was added.
- `Community 17 (2)` depicts a Student Opportunities-selected **Challenge** grid, conflicting with Desktop 11's opportunity listings. Its place in the navigation and intended relationship to the listing are unclear, so no challenge route was invented.
- Feed screenshots display an unsaved control while the Saved screenshot shows populated items. The preview starts with the four sample posts saved so that the Saved screen is populated; save state is shared and can be changed locally.
- Exact designer-supplied profile and project image assets were not included. Existing external Unsplash preview images and initials are temporary substitutes; availability and visual fidelity depend on those external images.

### Components and interaction boundaries

- Updated Community layout/subnavigation, post cards and image grid, composer, filter controls, side rail, event/opportunity cards, and showcase cards. Community route definitions and the Student and Tutor route trees were not changed.
- Posts can be created and edited in memory, liked, saved, commented on and replied to; feed search and category filters operate on mock data. Images (up to four, 5 MB each) are previewed locally. Audience/group selection is illustrative and does not enforce visibility. Following is a local preview; sharing, reposting, reporting, applications and registration explicitly report that services are not connected.
- Data is held only while the Community layout is mounted; reload or navigation outside the section resets it. Category assignments to existing mock posts are illustrative, since the images do not specify category membership. The showcase composer adds a feed preview, not a gallery item.
- Horizontal category and section navigation, narrower side navigation, responsive cards, mobile composer, keyboard focus handling and empty states have been added or adjusted. The side rail is hidden below extra-large widths. Actual visual and keyboard behavior across viewports has not been browser-verified.
- Real feeds, profiles, audience permissions, file storage, comments/replies, saved state, reactions, notifications, reporting, applications, event registration, mentorship and pagination need documented backend contracts. Loading, profile-detail, actual upload and pagination states are not implemented because no applicable detail design or service is available. Suggested connections and mock engagement counts are illustrative.

### Validation and remaining work

- `npm run build --workspace=apps/learning` — passed.
- `npm run lint --workspace=apps/learning` — passed.
- `git diff --check` — passed; `git diff --no-index --check /dev/null apps/learning/src/pages/dashboard/community/communityState.ts` — no whitespace errors (exit 1 because the files differ).
- Browser testing was unavailable: local browser automation packages and a browser executable were not installed, and the integrated browser previously could not reach the local Vite server. No persistent server was started for this pass. Visual comparison was made against the supplied screenshots by inspection only.
- Remaining: validate desktop/tablet/mobile visually and with keyboard/screen reader, obtain the missing assets and clarify Challenge/mentorship designs, then integrate the real Community services and add automated interaction tests when test tooling is available.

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
