# Portal API contract (Core `/api/portal/*`)

The contract between Ivoro Core (server) and the Client Portal (caller). **Change this file first**, then Core,
then the portal, in the same session if you can. Log the change in both apps' PROGRESS files.

## Every request

- Only the portal **server** calls these routes. Never the browser.
- Header `x-portal-secret: <PORTAL_API_SECRET>` on every request. Wrong or missing: `401 bad_secret`.
- Header `Authorization: Bearer <session token>` on every request except login. Missing, unknown, expired or
  revoked: `401 no_session`. Disabled user: `401 disabled`.
- Login only: header `x-portal-client-ip: <visitor's IP>`, set by the portal server. Without it, all callers share
  one rate limit.
- Any route: a body that is not JSON, or has a field missing, not text or too long: `400 bad_request`. A failure in
  Core: `500 server_error`.
- JSON in, JSON out. Dates are ISO strings in UTC. Money is integer cents plus a currency code.
- A record that belongs to another client returns `404 not_found` (never 403, so ids leak nothing).

Error shape:

```json
{ "error": { "code": "wrong_details", "message": "Username or passcode is wrong." } }
```

`message` is plain English, safe to show to the client as it is.

## Auth (Milestone 1)

| Method and path | Body | Success | Errors |
| --- | --- | --- | --- |
| `POST /api/portal/auth/login` | `{ username, passcode }` | `200 { token, expiresAt, mustChangePasscode }` | `401 wrong_details`, `423 locked` (`retryAt`), `401 disabled`, `429 rate_limited` |
| `POST /api/portal/auth/logout` | none | `204` (revokes this session) | `401 no_session` |
| `GET /api/portal/me` | none | `200 { user: { displayName, username, mustChangePasscode }, client: { name, company } }` | `401` |
| `POST /api/portal/auth/passcode` | `{ current, next }` | `204` (other sessions revoked) | `401 wrong_details`, `423 locked` (`retryAt`), `400 weak_passcode` |

Rules: username is trimmed and lowercased. Passcode at least 10 characters. 5 wrong tries lock the username for
15 minutes. Max 20 login tries per IP per 15 minutes. Wrong username and wrong passcode give the same answer.

- Unknown usernames lock like real ones. `401 disabled` is only answered after a correct passcode.
- Failed tries do not expire on their own: a right passcode or a finished lock resets the count.
- A wrong `current` on `/auth/passcode` counts toward the same lockout.
- `weak_passcode`: under 10 or over 200 characters, or `next` equal to `current`.
- `retryAt` sits inside `error`:

```json
{ "error": { "code": "locked", "message": "Too many wrong tries. Please wait 15 minutes and try again.", "retryAt": "2026-12-05T12:15:00.000Z" } }
```

Checks for M1.8: right login; wrong passcode; unknown username (same answer); 6th wrong try locked; disabled
user; expired token; revoked token after logout; bad secret; passcode change revokes other sessions.

## Projects, milestones, updates (Milestone 2)

A client has at most one project, so `projects` holds zero or one item.

| Method and path | Success |
| --- | --- |
| `GET /api/portal/projects` | `200 { projects: [{ id, name, status }] }` |
| `GET /api/portal/projects/:id` | `200 { project: { id, name, status, phase, nextStep, startedOn, targetDate }, currentMilestone, latestUpdate, counts: { pendingApprovals, openNeeds } }` |
| `GET /api/portal/projects/:id/milestones` | `200 { milestones: [{ id, position, title, scope, amountCents, currency, status, paymentStatus, paymentUrl, dueOn, paidOn }] }` |
| `GET /api/portal/projects/:id/updates` | `200 { updates: [{ id, body, publishedAt }] }` (published only, newest first) |

## Needs, approvals, files (Milestone 3)

| Method and path | Body | Success | Errors |
| --- | --- | --- | --- |
| `GET /api/portal/projects/:id/needs` | | `200 { needs: [{ id, title, details, status, dueOn, files }] }` | |
| `POST /api/portal/needs/:id/sent` | | `200 { need }` | `409 already_done` |
| `GET /api/portal/projects/:id/approvals` | | `200 { approvals: [{ id, title, details, linkUrl, file, milestoneId, status, clientNote, decidedAt, decidedBy }] }` | |
| `POST /api/portal/approvals/:id/decision` | `{ decision: "approved" \| "changes_requested", note }` | `200 { approval }` | `400 note_required`, `409 already_decided` |
| `GET /api/portal/projects/:id/files` | | `200 { files: [{ id, name, sizeBytes, mime, uploadedBy, createdAt, needId }] }` | |
| `POST /api/portal/files/upload-url` | `{ projectId, needId?, name, sizeBytes, mime }` | `200 { fileId, uploadUrl, token }` | `413 too_large` (over 25 MB) |
| `POST /api/portal/files/:id/complete` | | `200 { file }` (status becomes ready) | `409 not_uploaded` |
| `GET /api/portal/files/:id/download` | | `200 { url, expiresAt }` (signed, 5 minutes) | |

The portal passes `uploadUrl` to the browser, which uploads straight to Supabase Storage, then the portal calls
`complete`. Files stuck in `pending` for over a day are cleaned up by Core (M4).
