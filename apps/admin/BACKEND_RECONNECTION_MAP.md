# Admin rebuild backend reconnection map

The rebuilt screens use in-memory fictional data only. Backend reconnection is a separate, not-yet-approved phase. Adapters must translate confirmed service contracts into presentation models, preserving loading, error and empty states without changing approved interfaces. No new endpoints are proposed here.

## Dashboard

- Presentation sources: learner records from `Student` in `src/rebuild/mocks/people.ts`; published course count from `Course` in `src/rebuild/mocks/courses.ts`; internship applications from `dashboardInternshipApplications` in `src/rebuild/mocks/dashboard.ts`; period-specific revenue, expenses and derived profit in that same dashboard mock.
- Current consistency rules: the learner/path distribution is computed from the listed learners; active courses means courses with `Published` status; internship applications are counted from the explicit fictional internship records; every profit value is revenue minus expenses.
- Existing candidate: `fetchPlatformOverview` in `src/services/adminDashboardApi.ts` returns platform totals for users, active users, freelancers, clients, jobs, conversations and messages. That shape does not currently supply the Dashboard's learner/course/internship breakdowns or chart series; confirm the correct source and definitions before connecting.
- Existing finance candidates: `adminLearningApi.financialStatistics()` and `financialHistory()` in `src/services/adminLearningApi.ts`. Inspect and validate their actual response contracts before mapping to the chart; do not infer units, date buckets, or revenue/profit semantics.
- The new Dashboard does not import these services or make network requests. Example chart values are never production statistics.

## Recruiters & companies

- Presentation model: `Company` in `src/rebuild/mocks/recruiters.ts`: company name and email, recruiter name and email, hires, role count, performance percentage, status, and associated skills.
- Existing candidate: `fetchAdminClients` in `src/services/adminClientsApi.ts` provides paginated, searchable client records. Its current typed shape includes company name/industry/website, contact/title, client type, and active state; it does not define the table's opportunity counts, associated skills, performance score, or verification state.
- Before reconnecting, confirm whether the displayed row represents a client, a company, or a joined company/recruiter record; define the source and authorization for each metric/status. Do not fabricate performance or verification from `is_active`.
- The shared table currently uses only local fictional `.example.test` contact records.

## Courses, tutors, categories and reviews

- Presentation models: `Course`, `Tutor`, `CourseReview`, and their preview state types in `src/rebuild/mocks/courses.ts`. The five course statuses, tutor verification/account-active states, categories, enrollment counts and review moderation are frontend preview data, not backend enum commitments.
- Existing contract candidates, preserved in `src/services/adminLearningApi.ts` and currently consumed only by the original protected `src/pages/LearningManagement.tsx`:
  - `publications(kind, status, page)` and `publication(kind, id)` for course/path publication records.
  - `reviewPublication(kind, id, decision, feedback)` with the existing publication decision type.
  - `tutorApplications(status, page)`, `tutorApplication(id)`, `verifyTutor(...)`, and `reviewTutor(id, decision, feedback)` for tutor applications and review.
- The original management page loads publication records with `under_review` and handles the service's established review decisions. Determine how returned backend fields and statuses map to the Course Management UI; do not assume the new `Draft`, `Pending Review`, `Published`, `Rejected`, or `Archived` values are interchangeable with service states.
- The current learning service does not provide typed methods for course creation/editing, category management, or learner course-review moderation. Those workflows need separately approved, documented contracts before integration; do not add endpoints based on the preview UI.
- Preview publishing, tutor approval/rejection, category edits and review moderation affect local component state only. They are not real administrative decisions.

## Students

- Presentation model: `Student` in `src/rebuild/mocks/people.ts`: ID, name, email, learning path, numeric percentage progress, status and joined date.
- Future read requirements: paginated student list, name/path search, status and progress data, and student detail. Define server-side filter and sort contracts before connecting.
- Future actions: status change with authorization, confirmation, loading and explicit success/error feedback; messaging requires its own integration. Never treat a preview toggle as an operation.
- Existing candidates: `fetchAdminUsers` and `updateAdminUserStatus` in `src/services/adminUsersApi.ts`; their response and permission rules need an adapter and review.

## Freelancers

- Presentation model: `Freelancer` in `src/rebuild/mocks/people.ts`: ID, name, email, skill/category, completed projects, earnings, status, and optional phone, location, experience, hourly rate, availability, skills and bio.
- Future read requirements: paginated and searchable talent list, category/status filters and details. Define how category and financial aggregates map to actual data.
- Future actions: create and upload image with validation, loading and explicit error handling. The current photo is a local form preview only.
- Existing candidates: `fetchAdminFreelancers` and `createAdminFreelancer` in `src/services/adminFreelancersApi.ts`. Transform their inputs and outputs at a page-level adapter boundary.

## Projects

- Presentation model: `Project` in `src/rebuild/mocks/projects.ts`: ID, title, description, owner/type, optional email, category, budget, deadline, progress and status.
- Future read requirements: paginated project list, student/freelancer and status filters, detail, owner, milestones, activity and deliverables. The example timeline is not a backend contract.
- Future actions: create, edit, approve and reject with authorization, confirmation and explicit loading/error states; downloads, messaging, meeting scheduling and reports require separate integration. Preview actions do not communicate with a server.
- Existing candidate: `fetchAdminStudentProjects` in `src/services/adminStudentProjectsApi.ts`; verify its coverage before implementing an adapter. No new endpoint is specified here.

## Applications and obsolete routes

- The Dashboard's internship count uses a dedicated fictional set of internship application records. Reconnection must clarify the backend definition, pagination/aggregation behavior, and whether the existing Applications contract supports a distinct internship subset.
- `/admin/jobs` redirects to the protected Recruiters / Clients section, and `/admin/internships` redirects to protected Applications. Original page sources and services remain intact; do not reconnect or remove those source modules as part of this preview routing change.

## General requirements before reconnection

- Preserve Admin authentication, authorization, secure transport, cancellation, and explicit error behavior already used by the existing services.
- Define server pagination, search, sort, enum mapping, summary totals, and data ownership before adapting a preview model.
- Replace local mock state only after the backend contracts and field semantics are approved. Do not retain success-shaped mock fallbacks when a live request fails.
- The Dashboard and Courses Management currently import no API services and call no network primitives.
