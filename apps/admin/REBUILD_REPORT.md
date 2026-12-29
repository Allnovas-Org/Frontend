# Admin dashboard rebuild — implementation report

## Design and implementation

- Implemented the Dashboard from the supplied reference: responsive welcome/actions, three summary cards, Day/Week/Month revenue chart, matching profit chart, learner path doughnut and legend, Recent Learners table, and Recruiters & Companies table.
- Used the supplied recruiter table structure for the full Recruiters & Companies route and Dashboard. A shared table presents company name/email, recruiter name/email, roles/skills, performance progress, status, and a working View details action.
- Added a standalone Courses Management experience consistent with the Allnova Admin design system. It contains Total courses, Published courses, Pending review and Active tutors cards; All Courses, Tutors, Categories and Reviews tabs; search/filter/sort/pagination; all five course states; course details drawer; validated add/edit forms; and confirmation dialogs for publishing/review, tutor decisions and local review moderation.
- All new records are fictional and in-memory. Course/recruiter actions explicitly identify themselves as preview-only. Dashboard totals are derived from local student, application, course and finance records; chart profit equals revenue less expenses and path percentages are computed from the displayed learners.
- Existing freelancer creation and project-creation flows are linked from Dashboard actions.
- Retained route-level lazy loading for Dashboard, Courses Management and other rebuilt sections.

## Navigation

- Removed Freelance Jobs and Internship Management from `AdminNavbar` and AdminLayout's header navigation search.
- `/admin/jobs` redirects to the protected Recruiters / Clients route; `/admin/internships` redirects to the protected Applications route.
- The original job and internship page sources, API services, hooks, and backend records are retained. The existing RequireAdmin wrapper remains in place.
- Existing sidebar entries, including Courses, Applications, Course / Internship Payments, Freelancer Payments and Projects, remain available.

## Changed files

- `src/App.tsx`
- `src/components/AdminNavbar.tsx`
- `src/layout/AdminLayout.tsx`
- `src/rebuild/components/RecruitersTable.tsx` (new)
- `src/rebuild/mocks/courses.ts` (new)
- `src/rebuild/mocks/dashboard.ts` (new)
- `src/rebuild/mocks/recruiters.ts`
- `src/rebuild/pages/CoursesManagement.tsx` (new)
- `src/rebuild/pages/Dashboard.tsx` (new)
- `src/rebuild/pages/RecruiterWorkspace.tsx`
- `PREVIEW_STATUS.md`
- `REBUILD_REPORT.md`
- `BACKEND_RECONNECTION_MAP.md`

No files under `apps/admin/src/pages/`, `src/auth/`, `src/services/`, or `src/hooks/` were changed. `apps/main/`, `apps/learning/`, backend/database, package manifests, Vercel and domain configuration remain untouched.

## Validation

- `npm run build --workspace=apps/admin` — passed.
- `./node_modules/.bin/tsc --noEmit --jsx react-jsx --module esnext --target es2022 --moduleResolution bundler --skipLibCheck --allowSyntheticDefaultImports apps/admin/src/vite-env.d.ts apps/admin/src/App.tsx` — passed.
- `git diff --check` — passed.
- `git diff --exit-code backup/admin-dashboard-before-design-rebuild-20261224 -- apps/main/ apps/learning/ apps/admin/src/auth/ apps/admin/src/services/ apps/admin/src/hooks/ apps/admin/src/pages/ package.json package-lock.json vercel.json apps/admin/vercel.json` — passed with no protected-file differences.
- Static search found no live service imports or network request primitives in rebuilt pages/components. No Dashboard/Courses route references `DesignPlaceholder`.
- A local Vite server served the app to `curl`; the integrated browser returned connection refused. Authenticated browser visual/interaction tests at desktop, tablet and mobile sizes could not be completed. No authentication bypass was attempted.
- No dependencies were installed and no commit, push, merge, or deployment was made.

## Remaining limitations

- Preview mutations reset when the protected layout is unmounted or the page is refreshed; there is no persistence.
- Visual fidelity, responsive behavior, accessibility, and user flows still need authenticated browser review. Runtime API/network and sign-in/sign-out regression tests were not performed.
- Dashboard charts, enrollment distribution, mock revenue, companies, tutors, courses, applications and moderation records are illustrative only, not production metrics or platform activity.
- Existing header notification/profile/settings controls and pre-existing rebuilt sections were preserved rather than expanded in this batch.

## Reconnection

See [BACKEND_RECONNECTION_MAP.md](./BACKEND_RECONNECTION_MAP.md) for existing service candidates, the current preview data shapes, and contracts that still need confirmation before backend integration.
