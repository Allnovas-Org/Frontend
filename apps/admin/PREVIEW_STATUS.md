# Allnova Admin Dashboard Design Preview

## Route coverage

20 of the original 22 administrative routes have implemented preview screens or workflows. The two obsolete routes remain protected and redirect to the relevant supported section:

- `/admin/jobs` redirects to Recruiters / Clients.
- `/admin/internships` redirects to Applications.

Implemented screens include:

- Dashboard overview
- Students
- Freelancers and Add Freelancer
- Projects, Project Details and Post Project workflow
- Recruiters / Clients, Recruiters & Companies, vacancies and available jobs
- Courses Management: courses, tutors, categories and reviews
- Applications
- Course / Internship Payments and Freelancer Payments
- Transactions, Messages, Certificates, Profile and Settings

All Admin navigation entries remain within the protected `/admin` layout. Courses, Applications, Course / Internship Payments, Freelancer Payments, Projects, and the other existing entries are retained. Freelance Jobs and Internship Management are removed from the sidebar and header navigation search.

## New preview work

- The Dashboard uses the supplied design hierarchy: welcome and actions, three summary cards, period-selectable revenue/profit charts, learner path distribution, recent learners and the recruiter/company table.
- Dashboard counts and charts use fictional local records. The course and learner totals, student-application count, progress values, learning-path percentages and revenue/profit calculations are derived from those records.
- Recruiters & Companies now shares one compact, responsive table component between its route and the Dashboard. Table records use fictional `.example.test` emails and semantically matched recruiter/company fields.
- Courses Management is a frontend-only workspace with local course, tutor, category and review data; search, status/category filtering, sorting, pagination, drawers, validated forms, and confirmation-based preview moderation.
- Every administrative action described on the new Courses page is explicitly local preview state. No live learning API or new endpoint is used.

## Protected boundaries

- `apps/main/`, `apps/learning/`, Admin authentication, Admin API services/hooks, and preserved `apps/admin/src/pages/` source were not modified.
- Backend, database, package manifests, domain and Vercel configuration were not modified.
- Existing authentication routes, `RequireAdmin`, and logout behavior were not changed.
- Original pages and services for the redirected legacy routes remain in the repository.
- No dependencies were installed, and no commit, push, merge, or deployment was made.

## Validation and limitations

- `npm run build --workspace=apps/admin`: passed.
- `./node_modules/.bin/tsc --noEmit --jsx react-jsx --module esnext --target es2022 --moduleResolution bundler --skipLibCheck --allowSyntheticDefaultImports apps/admin/src/vite-env.d.ts apps/admin/src/App.tsx`: passed.
- Protected paths compared with `backup/admin-dashboard-before-design-rebuild-20261224`: no differences.
- Static search found no service imports or network request primitives in rebuilt pages/components.
- The temporary local Vite server responded to `curl`, but the integrated browser could not connect to it. Desktop/tablet/mobile visual and interaction testing therefore remains outstanding. No Admin session was available, and no authentication bypass was attempted.
- Build and static inspection do not substitute for authenticated runtime, accessibility, network, or visual regression testing.

## Backend reconnection

See [BACKEND_RECONNECTION_MAP.md](./BACKEND_RECONNECTION_MAP.md). Backend integration remains a later, separately approved phase. Confirm API contracts, permissions, server-side totals and pagination, error/loading states, and preview-to-production behavior before replacing any local data.
