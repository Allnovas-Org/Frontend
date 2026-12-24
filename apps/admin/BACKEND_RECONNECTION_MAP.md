# Admin rebuild backend reconnection map

The current rebuilt screens use in-memory fictional data only. Do not connect real services until the remaining design work is approved. Adapters should convert backend responses to the presentation models below, preserving loading, error and empty states without changing the visual components.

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

Other routes remain placeholders and have not yet been analyzed sufficiently to specify their integration contracts.
