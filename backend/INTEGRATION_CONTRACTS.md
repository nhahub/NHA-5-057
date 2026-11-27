# ECHO Egypt API Integration Contracts

This document records contracts from the current source. It distinguishes behavior already implemented from gaps that still need a frontend/team integration. It does not change public or teammate-owned code.

## Reports: submit a report

**Derived from `backend/src/routes/report.routes.js` (`POST /`), `backend/src/controllers/report.controller.js` (`createReport`), `backend/src/models/report.model.js` (`reportSchema`).** Submission requires a valid bearer token and is limited to 30 requests per IP per rolling hour. Success is HTTP 201 with `{ "status": "success", "message": "...", "data": { "report": ... } }`.

### Place report request

```json
{
  "targetType": "place",
  "place": {
    "name": "Temple entrance",
    "governorate": "Luxor",
    "experience": "<optional-experience-object-id>",
    "stopId": "<optional-stop-object-id>",
    "coordinates": { "lat": 25.7, "lng": 32.6 }
  },
  "category": "safety",
  "description": "The entrance path is damaged and needs a warning sign.",
  "photo": {
    "url": "https://res.cloudinary.com/<cloud>/image/upload/<asset>",
    "publicId": "echo-egypt/reports/<asset>"
  }
}
```

`place.name` is required (max 120 chars); `governorate` is optional, trimmed, max 80 chars; place `category` is required and one of `cleanliness`, `accessibility`, `safety`, `road`, `signage`, `facilities`, `other`. `coordinates`, if supplied, must fall within Egypt bounds (lat 22.0–31.7, lng 24.7–36.9). The optional photo must already be uploaded; do not send base64 or a local file path. `description` is accepted and stored in the model's `details` field (max 1000 chars). `reason` is optional for places and defaults to `other` unless it is a recognized reason. The create response uses the same public allowlist as the reporter's own report view; internal notes and staff assignment/identity fields are omitted.

### Existing entity report request

```json
{
  "targetType": "memory",
  "targetId": "<active-memory-object-id>",
  "reason": "inappropriate",
  "description": "This content contains a misleading claim."
}
```

`targetType` is `memory`, `user`, `experience`, or `place`. For the first three, `targetId` and a valid model `reason` are required, the target must exist and be active, and a duplicate active report by the same reporter is rejected with HTTP 400. `description` is accepted as an additive alias for `details`; either is trimmed and capped at 1000 chars. The generic entity path currently does not persist `photo` or `category` even though the model has a photo field. It returns HTTP 201 and `data.report`.

### Reporter tracking

**Derived from `backend/src/routes/report.routes.js` (`/my-reports` before `/:id`), `backend/src/controllers/report.controller.js` (`getMyReports`, `getMyReportById`), `backend/src/utils/report-helpers.js` (`toPublicReportView`).** Both routes require a valid bearer token. List query parameters are optional `page` (default 1), `limit` (default 20, max 50), and `status` from `pending|under_review|assigned|in_progress|resolved|dismissed`. Query always scopes by `reporter: req.user.id`, newest first.

```json
{
  "status": "success",
  "results": 1,
  "total": 1,
  "page": 1,
  "limit": 20,
  "totalPages": 1,
  "data": { "reports": [{
    "_id": "<id>", "reportCode": "REP-123ABC", "targetType": "place",
    "category": "safety", "reason": "other", "description": "...",
    "place": { "name": "Temple entrance", "governorate": "Luxor", "coordinates": { "lat": 25.7, "lng": 32.6 } },
    "photo": { "url": "https://...", "publicId": "echo-egypt/reports/..." },
    "status": "pending", "displayStatus": "Received", "publicReply": "",
    "createdAt": "<ISO-date>", "updatedAt": "<ISO-date>",
    "timeline": [{ "status": "pending", "displayStatus": "Received", "changedAt": "<ISO-date>" }]
  }] }
}
```

`GET /api/reports/my-reports/:id` returns `{ "status": "success", "data": { "report": <same safe projection> } }`. Invalid IDs, missing reports, and another reporter's report return 404. The projection is an allowlist; it omits internal notes, assignments, priority, resolution notes/actions, reporter/staff identity, and timeline author/note. The schema has no public-reply timestamp field, so none is returned.

## Public report UI field mapping and handoff gaps

**Derived from `frontend/src/components/reports/ReportModal.jsx` (`handleSubmit`), `frontend/src/services/reportsStorage.js` (`REPORT_CATEGORIES`, `createReport`), `backend/src/controllers/report.controller.js` (`createReport`), `backend/src/models/report.model.js` (`reportSchema`).** The public modal currently writes to browser localStorage; it does not call the report API. Its UI values are not the backend contract.

| Public UI field | Current local meaning | API field / proposed mapping |
|---|---|---|
| `title` | Required title, minimum 4 chars | No report title field. Prefix it to `description` (e.g. `Title: ...\n\n...`) until schema/API adds a title. |
| `category` | One of Incorrect Information, Safety & Security Concern, Route / Location Inaccuracy, Pricing / Overcharge Discrepancy, Environmental / Conservation Issue, General Feedback & Suggestion | For a place report map to backend enum: Safety → `safety`; route/location → `road`; other matching fields → `other`. Put the original category label in `description`. For entity reports use backend `reason` enum and explain category in `description`; generic path ignores `category`. |
| `relatedTripId` | Optional local trip id | Not persisted on a report. Keep local-only or include trip context in `description`; do not send as `tripId` expecting it to persist. |
| `relatedTripTitle` | Derived from browser trip record | No report field; include as context in `description` if needed. |
| `relatedPlace` | Text location, or fallback from selected trip | For a place report map to `place.name`; `governorate` is a separate optional field and must be collected/mapped independently. This alone does not identify an entity `targetId`. |
| `description` | Required, minimum 15 chars | Send as API `description`; backend stores it in `details` (max 1000 chars). |
| `attachmentUrl` | URL or compressed base64 data URL | Upload file through authenticated `/api/upload/single` first; send `{photo:{url,publicId}}` only for place reports. Never send a data URL/base64 to report creation. Generic entity reports currently do not save `photo`. |
| local `reporter` name | Read from localStorage | Do not send; server uses authenticated `req.user`. |
| local `submittedAt`, local `status`, edit/update payload | Browser-owned values | Server sets dates/status; no public report edit endpoint exists. Use `GET /api/reports/my-reports` to track status. |

The previous proposal's `placeDetails.placeName` is not read by the controller; use `place.name`. `reason: pricing|safety|incorrect_info|general` is invalid as-is: allowed `reason` values are `spam|inappropriate|harassment|misinformation|copyright|other`; place reports instead require `category` from the place enum above. `images[]` is not the report model field; use the singular `photo:{url,publicId}` for place reports. The backend has no separate `description` storage key; the new alias maps it to `details`.

## Memory visibility

**Derived from `backend/src/routes/memory.routes.js` (public GETs and protected `/admin`), `backend/src/middleware/auth.middleware.js` (`optionalAuth`), `backend/src/controllers/memory.controller.js` (`getAllMemories`, `getAdminAllMemories`, `getMemoryById`, `getUserMemories`, `likeMemory`, `addComment`), `backend/src/utils/memory-visibility.js`.** Anonymous/regular users get only active non-hidden memories; a hidden ID is 404, including for its owner. Optional invalid/expired/deactivated tokens act as anonymous and do not turn public GETs into 401. Current admin/reports-manager users may see active hidden items by ID. Soft-deactivated memories (`isActive:false`) are excluded from every public memory GET, even for staff. The full moderation listing including inactive items is now `GET /api/memories/admin` and requires admin or reports_manager. `?all=true` on the public feed cannot reveal inactive memories. Like/comment against hidden memory by a regular user returns 404.

## Public experiences

**Derived from `backend/src/routes/experience.routes.js` (`GET /`, `GET /:id`), `backend/src/controllers/experience.controller.js` (`getAll`, `getExperienceById`), `backend/src/utils/experience-stops.js` (`toPublicExperience`).** List only matches `{isActive:true}`, excludes the heavy `stops` array, and returns `status`, `results`, `total`, `page`, `totalPages`, `data.experiences`. Query parameters: `page`, `limit`, `location` or `city`, `category`, `mood` or comma-separated `moods`, `budget` or `minPrice`/`maxPrice`, `duration` or `minDuration`/`maxDuration`, `search`, and `sort`. Default sort is newest; default page/limit are 1/10. Detail is active-only and returns `data.experience` with `mapLabel`, computed `mapLabelDisplay`, `coordinates`, and nested `stops`. Stops and services are active-only and ordered by `order`; each service's options are active-only. The nesting order is `stops > services > options`.

## Trips

**Derived from `backend/src/routes/trip.routes.js` (`POST /` with `protect`), `backend/src/controllers/trip.controller.js` (`createTrip`).** Required JSON fields are `title`, `destination`, `startDate`, `endDate`, `budget`. Optional fields are `experiences` (array of active experience IDs) and `notes`. End date must not precede start date; invalid/inactive experience IDs return 400. The authenticated user is assigned as owner by the server. Response is HTTP 201 `{ "status": "success", "data": { "trip": ... } }`.

```json
{
  "title": "Cairo weekend",
  "destination": "Cairo",
  "startDate": "2030-03-01T00:00:00.000Z",
  "endDate": "2030-03-03T00:00:00.000Z",
  "budget": 2500,
  "experiences": ["<active-experience-object-id>"],
  "notes": "Optional trip notes"
}
```

The public `PreferencesModal` currently creates local trips through `tripsStorage`; `tripManager` has a separate API-based add/sync path. The UI's `people`, `travelType`, `duration`, start/end times, and date-range label are not fields accepted by `POST /api/trips`; the backend model/controller currently stores only the fields listed above.

## Settings and maintenance

**Derived from `backend/src/routes/setting.routes.js` (`GET /public`, admin GET/PATCH), `backend/src/routes/admin.routes.js` (`/settings`), `backend/src/controllers/setting.controller.js` (`getPublicSettings`, `updateSettings`), `backend/src/middleware/maintenance.middleware.js` (`createMaintenanceGuard`), `backend/src/utils/maintenance-helpers.js` (`isAlwaysPassRoute`).** The public settings route is exempt from the global maintenance guard. Maintenance rejection is HTTP 503, with `Retry-After` and no-store headers:

```json
{ "status": "fail", "code": "MAINTENANCE_MODE", "message": "...", "estimatedEndAt": "<ISO-date-or-null>" }
```

The configured maintenance cache TTL is 10 seconds; settings writes use the same validation, invalidate the cache, and emit an audit event. **Spec mismatch:** actual `/api/settings/public` additionally returns `supportEmail`, `contactPhone`, `address`, `socialLinks`, `bookingEnabled`, and `maxMemoryImages`, beyond the requested allowlist `platformName`, `platformTagline`, `announcementBanner`, `currency`, and the listed `maintenanceMode` fields. It does not expose `allowedIps` or `enabledBy`. These extra existing response keys were left intact to honor the no-response-key-removal compatibility rule; the route's fields should be reviewed with the API owner.

### Homepage hero carousel

The admin settings document stores homepage hero copy and an ordered `hero.slides` array. Each slide has a stable `id`, image URL, optional Cloudinary `publicId`, title, location, and alternative text. Admin updates use `PATCH /api/admin/settings`; the public-safe fields are exposed as `data.hero` from `GET /api/settings/public` without Cloudinary identifiers. The model accepts 1–10 slides and requires unique slide IDs. Uploads use the authenticated `POST /api/upload/single` endpoint with `folder=echo-egypt/hero`. A slide removed from settings is eligible for Cloudinary deletion only after the settings update succeeds; the existing image deletion endpoint still rejects any asset referenced by other site content.

## Errors and rate limits

**Derived from `backend/src/utils/AppError.js` (`AppError`), `backend/src/middleware/error.middleware.js` (production response), `backend/src/middleware/rate-limit.middleware.js` (`createRateLimiter`), `backend/src/routes/auth.routes.js`, `backend/src/routes/report.routes.js`.** Operational production errors use `{status:"fail",message,code?}` for 4xx and `{status:"error",message,code?}` for 5xx. `code` is optional and only present when set by that error. Relevant outcomes: 401 missing/invalid auth; 403 authenticated role lacks access; 404 not found/hidden/another reporter; 409 referenced image cannot be deleted; 429 `{status:"fail",code:"RATE_LIMITED",message}` plus `Retry-After`. Development mode additionally includes `error` and `stack`.

| Endpoint group | Limit | Window |
|---|---:|---:|
| login + signup | 20 | 15 minutes |
| Google + exchange-code | 40 | 15 minutes |
| report creation | 30 | 1 hour |

Rate-limit state is in-memory per server process and keyed by request IP. Clients should honor the `Retry-After` header after 429.

## Role permission matrix

**Derived from `backend/src/routes/report.routes.js`, `backend/src/routes/memory.routes.js`, `backend/src/routes/experience.routes.js`, `backend/src/routes/user.routes.js`, `backend/src/routes/setting.routes.js`, and `backend/src/routes/admin.routes.js`.**

| Capability | Anonymous | User | Reports manager | Admin |
|---|---:|---:|---:|---:|
| Public experiences and visible memories | Yes | Yes | Yes | Yes |
| Read active hidden memory | No | No | Yes | Yes |
| Full memory moderation list (`/api/memories/admin`) | No | No | Yes | Yes |
| Submit report | No | Yes | Yes | Yes |
| Read own report tracking | No | Yes | Yes (own only) | Yes (own only) |
| Read/manage report queue | No | No | Yes | Yes |
| Create/update/delete experiences | No | No | No | Yes |
| Admin users/platform settings | No | No | No | Yes |
| Delete Cloudinary upload | No | No | No | Yes |

## Source checks related to this contract

- Memory query audit: public list `Memory.find(filter)` and `countDocuments(filter)` share the active/visibility filter; public detail `findOne({_id,isActive:true})` then checks `canViewMemory`; user list `find({user:userId,isActive:true,moderationStatus:{$ne:"hidden"}})`; like/comment/comment-delete query `{_id,isActive:true}` then check visibility. Admin summary `Memory.countDocuments` and `Memory.find` are admin-only and deliberately include hidden/flagged counts/records for moderation. Admin dashboard aggregates are staff-only, report moderation updates use `findByIdAndUpdate`, and standard report creation checks target with `{_id,isActive:true}`. No `populate("memories")` was found.
- User deletion is soft deactivation with `assertCanDeactivate` self/last-admin guards, audit logging, 204 response; no hard-delete operation on `User` was found. `sanitizeUserUpdates` is allowlisted and excludes role/password/deactivation fields.
