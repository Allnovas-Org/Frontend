# Admin dashboard rebuild — incomplete

## Design review

- 150 PNGs were reviewed as indexed contact-sheet thumbnails; selected references were also inspected at full size. Thumbnail review is insufficient to establish the fine detail of every export, so the complete design inventory and fidelity review remain outstanding.
- `Certificate*.png` (10): certificate table, details, status and preview states.
- `Community *.png` (13): administrator settings, notification, security and preference states despite the filename.
- `Empty screen*.png` (7): project details, empty and modal states.
- `Frame*.png` (11): freelancer table/filter components, certificate statistics and preference fragments.
- `new user screen*.png` (102): students, freelancer and recruiter management, job lists, freelancer form, projects, applications and payment/transaction screens and states.
- `Recruiters/new user screen.png` (1): recruiter overview.
- `Student.png` (1): side-by-side admin and Learning profile references; the Learning side is outside scope.
- `image 57.png` (1): standalone artwork. `v*.png` (4): message views and tab states.

Some exports contain conflicting labels, repeated data or mismatched active navigation. Their precise intent needs closer review; the overview dashboard and separate courses/internships references have not been identified confidently.

## Implemented so far

| Route | Work completed | Important gaps |
| --- | --- | --- |
| `/admin/students` | Fictional table, name/path search, details dialog and temporary status toggle | Pagination, confirmation and message integration; visual/browser review |
| `/admin/freelancers` | Fictional summary, talent table, skill filter, search and details dialog | Exact category/status variants, full profile details and visual review |
| `/admin/freelancers/add` | Validated local form, skill chips and image preview; adds a temporary list entry | Photo is not retained; data is not persisted or sent |
| `/admin/projects` | Fictional project cards, owner/status filters and local creation dialog | Sorting, menus and additional reference states |
| `/admin/projects/:id` | Mock overview, owner, milestones, local approval/rejection confirmation | Editing, files, activity, profile and quick actions unavailable |

Reusable preview components include in-memory people/project providers, avatars, status badges and native modal dialogs. The existing sidebar is retained; a collapsible mobile navigation wrapper was added. The existing logout button and authentication routes/guards were not modified.

Mock changes exist only while the protected layout remains mounted. Refreshing or leaving the layout resets them. Summary values are illustrative; the freelancer count reflects the local list. The original implementation files remain in `src/pages`.

## Remaining routes

These routes still render their existing isolated placeholders and are **not implemented**: `/admin`, `/admin/post-project`, `/admin/recruiters-clients`, `/admin/recruiters-companies`, `/admin/job-vacancy`, `/admin/available-job`, `/admin/jobs`, `/admin/courses`, `/admin/applications`, `/admin/course-payments`, `/admin/internships`, `/admin/freelancer-payments`, `/admin/profile`, `/admin/transactions`, `/admin/messages`, `/admin/certificates`, and `/admin/settings`. A placeholder here does not necessarily mean a reference is missing; most are unfinished despite relevant references.

## Validation and limitations

- `npm run build --workspace=apps/admin`: passed after each implementation batch.
- `./node_modules/.bin/tsc --noEmit --jsx react-jsx --module esnext --target es2022 --moduleResolution bundler --skipLibCheck --allowSyntheticDefaultImports apps/admin/src/vite-env.d.ts apps/admin/src/App.tsx`: passed.
- `git diff --exit-code backup/admin-dashboard-before-design-rebuild-20261224 -- apps/main/ apps/learning/ apps/admin/src/auth/ apps/admin/src/services/ apps/admin/src/hooks/ package.json package-lock.json`: passed.
- `git diff --check` and `git diff --no-index --check /dev/null <file>` for each untracked Admin file: passed.
- Static inspection found no service/hook imports or network primitives in the rebuilt files or layout/sidebar. Authentication remains outside this check. Direct and indirect runtime network traffic was not observed.
- Authentication routes and `RequireAdmin` wrappers were inspected in the route diff; `AdminNavbar.tsx` is unchanged relative to the backup branch.
- Browser interaction, responsive and visual comparison testing were not performed. The available browser pages belong to Learning, and no authenticated Admin browser session was supplied. No authentication bypass was attempted.
- Existing global header search, notification and settings controls have not been rebuilt. Desktop fidelity, mobile layout, accessibility and all remaining reference states still require browser verification.
- No dependencies were installed and no commit or deployment was made.
