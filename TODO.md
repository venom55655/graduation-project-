# User Management Implementation TODO

## Backend Changes
- [x] Add `updateMember` to `members.service.js`
- [x] Add `updateMember` to `members.controller.js`
- [x] Add `PUT /:id` route to `members.routes.js`
- [x] Add `updatePerson` to `people.service.js`
- [x] Add `updatePerson` to `people.controller.js`
- [x] Add `PUT /:id` route to `people.routes.js`
- [x] Add `history` array to `mockDB.js`
- [x] Create `history.service.js` with `addHistory`, `getHistory`
- [x] Create `history.controller.js` with `getHistory`
- [x] Create `history.routes.js` with GET endpoint
- [x] Register history routes in `server.js`
- [x] Update members/people create/update/delete to log history

## Frontend Changes
- [x] Create `/dashboard/users/manage/page.tsx` with Members, People, History tabs
- [x] Update `/dashboard/users/page.tsx` with "Manage Users" button (admin/operator only)
- [x] Clean up `/dashboard/settings/page.tsx` (remove member/people management)
- [x] Test and verify

## Summary
- **Manage Users page**: `/dashboard/users/manage` — Full CRUD for members and people (students, professors, assistants, workers, VIPs) with edit inline in tables. History tab shows audit trail.
- **Users page**: `/dashboard/users` — Added "Manage Users" button visible only to admin/operator roles.
- **Settings page**: `/dashboard/settings` — Simplified to theme toggle, user management link, and logout.
- **Backend APIs**: `PUT /api/members/:id`, `PUT /api/people/:id`, `GET /api/history` with audit logging on all mutations.
