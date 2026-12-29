---
applyTo: "apps/admin/**"
---

# Allnova Admin Dashboard Rebuild

## Mandatory rules

- Work exclusively inside apps/admin.
- Never modify apps/main or apps/learning.
- Never modify authentication, sign-in, sign-out,
  session handling, or RequireAdmin.
- Preserve authentication routes and guards.
- Do not modify backend servers or databases.
- Preserve existing API services and hooks.
- Do not connect rebuilt screens to live APIs
  until explicitly instructed.
- Use fictional local mock data during design work.
- Follow supplied Figma designs precisely.
- Do not invent screens, features or navigation items.
- Do not change approved layouts to accommodate APIs.
- Preserve existing Allnova branding.
- Implement reusable, responsive components.
- Match typography, spacing, colours and interactions.
- Do not delete existing pages prematurely.
- Reconnect approved routes individually.
- Do not install dependencies without approval.
- Do not push, merge or deploy without approval.
- Build and verify the Admin app after every batch.

The approved designs are the source of truth.
Backend integration must serve the approved interface.
