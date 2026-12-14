# Client Portal: progress

Read this first in every session. It is the memory between sessions: chat history is not.
Keep it short. "Handoff" is overwritten each time; "Log" only grows (roll entries older than 2 weeks into one
summary line each).

## Current state (7 Dec 2026)

| Area | Status |
| --- | --- |
| Next.js 16.4.6 scaffold (port 3001), brand CSS from Core, placeholder home page | Done, installed, runs on 3001 |
| Docs: PLAN, MILESTONES, PORTAL-API, this file | Done |
| Milestone 1: Foundation and login | M1.1 to M1.8 done (Milestone 1 complete) |
| `/login`, `/welcome`, logout, placeholder `/` | Done, checked in the browser |
| UI kit, env check, Core client (`src/lib/core.ts`), `/dev/me` check page, `npm test` | Done |
| Milestone 2: Projects, milestones and updates | M2.1 to M2.8 done (Milestone 2 complete) |
| Milestone 3: Approvals, requests and files | M3.1 to M3.8 done (Milestone 3 complete, browser check still to do) |
| Milestone 4: Hardening and launch | Not started |
| Git | Branch `portal-m1-auth`, no remote |

## Next task

**M4.4 [Both] Deploy** (mostly ops; also the single-instance rule and a production CSP check; see `docs/MILESTONES.md`).

## Handoff

Overwrite this section at every checkpoint (see CLAUDE.md). If a session ends mid-task, the next one starts here.

- Task in progress: none
- Done so far in this task: n/a
- Exact next step: n/a (start the next task)
- Files touched but not finished: none
- Open questions for Danish: none

## Log

### 8 Dec 2026 (M4.6, demo client)

- The portal shows "Demo account. Everything here is sample data." on every page when `/me` says `client.isDemo` (`DemoBanner` in the shell; `meOnce` shares one
  `/me` call per request with the page gate). `Me` type and test fixtures updated. `tsc` and `eslint` clean, `npm test` 43 passed. Core side in Core's PROGRESS.
- Not looked at in a browser (needs the demo client created in Core first).
- v1 is **not** marked done: M4.4 (deploy) is still open. Leftovers listed in PLAN "Not in v1".

### 7 Dec 2026 (M4.3, polish pass)

- Added: `/help` (plain instructions per page, in the header next to Log out), `error.tsx` (plain "Something went wrong" with Try again, no
  details shown), `not-found.tsx`, a skip-to-content link, `<main id="main">`, the current nav item marked (`aria-current`, `NavLinks` client
  component), bigger tap targets in the nav, the wordmark links home.
- Already in place and left alone: skeletons (every page has a Suspense fallback), empty states on each list, inline `role="alert"` errors for
  actions (a toast for these would hide on the next tap; kept inline), focus ring in `globals.css`.
- Checks: `tsc` and `eslint` clean, `npm test` 43 passed; `/help` redirects to login when logged out. **Not looked at in a browser**: 390 px width,
  keyboard walk-through, light mode, the error and 404 pages. Do with the milestone click-through.
- Help text states facts from the code (10 character passcode, 5 tries and 15 minutes, 25 MB, 5 minute download links); change it if those change.

### 7 Dec 2026 (M4.1, security pass)

- `next.config.ts` now sends security headers on every page: CSP (`frame-ancestors 'none'`, `connect-src` allows `https://*.supabase.co` for the
  signed upload PUT), `Referrer-Policy: no-referrer`, `nosniff`, `X-Frame-Options: DENY`, Permissions-Policy, HSTS in production, no `X-Powered-By`.
  Seen with `curl -I` on the dev server; `tsc` clean. Not yet checked: production mode, and a browser run to confirm the CSP blocks nothing (do in M4.4).
- Core side of the pass (routes audited, body-size check, test results) is in Core's PROGRESS.

### 7 Dec 2026 (M3.8, Milestone 3 check)

- Core: `npm test` 80 passed; `tsc` (source) and `eslint` clean; `tests/portal-requests.live.mjs` all ok against the dev server,
  database and bucket. Added 5 checks for Ivoro to client: admin-side upload, client lists it ("From Ivoro"), client downloads
  the bytes, another client gets 404, the client cannot `complete` Ivoro's file. Already covered: client upload with a real PUT,
  download, 25 MB + 1 gives 413, cross-client 404 on every route (no signed URL), two simultaneous decisions (one 200, one 409), counts.
  Test rows and objects removed (checked: 0 clients, empty bucket).
- Portal: `npm test` 43 passed, `tsc` and `eslint` clean.
- **Not done: the browser click-through** of Approvals, What we need, Files and the Overview counts (upload from the real
  pages, Mark as sent, 390 px, light mode, `next build`). Danish said he will do it at the end of the milestone.

### 7 Dec 2026 (M3.7 files page and overview widgets)

- `/p/[projectId]/files`: upload box (no need attached), one list of all ready files with "From Ivoro" or "From you", size, date, download.
  Nav has a Files link. Overview Approvals and What we need cards now show the real counts from `counts`, linking to those pages.
- Code: `features/needs/files.tsx`, `getFiles` in `lib/core.ts`, `features/projects/overview.tsx`. Upload reuses `NeedUpload`. No contract change.
- Checked: `npm test` 43 passed, `tsc` and `eslint` clean. Not run in a browser (Danish will check at the M3.8 milestone check).

### 7 Dec 2026 (M3.6 what we need page)

- `/p/[projectId]/needs`: open needs first, then sent, then done. Each card has details, due date, its files (download through
  `/files/[id]/download`), **Upload a file** (browser PUTs straight to the signed URL, then the portal confirms with Core) and
  **Mark as sent**. Done needs are read only. Nav has a "What we need" link. No contract change.
- Code: `features/needs/` (`upload.ts` pure and tested, `actions.ts`, `need-upload.tsx`, `need-card.tsx`, `needs.tsx`),
  `getNeeds`, `markNeedSent`, `startUpload`, `completeUpload` in `lib/core.ts`.
- Checked: `npm test` 43 passed (3 new), `tsc` and `eslint` clean. **Not run in a browser**: no real upload, Mark as sent,
  390 px, light mode, `next build`. Browser PUT to the signed URL from the portal origin is untested (Core's admin does the same).

### 7 Dec 2026 (M3.5 approvals page)

- `/p/[projectId]/approvals`: waiting ones first, each with Approve and Request changes. Either opens a note box with a confirm
  button and Cancel (note optional for approve, required for changes, 2000 chars). Decided ones show who, when and the note.
  A link shows as "Open link" (http/https only); an attached file goes through `/files/[id]/download`, which asks Core for the
  5-minute signed link and redirects. Nav has an Approvals link. No contract change. A 409 refreshes the list.
- Code: `features/approvals/` (`decision.ts` pure and tested, `actions.ts`, `approval-card.tsx`, `approvals.tsx`), `getApprovals`,
  `decideApproval`, `getDownloadUrl` in `lib/core.ts`, `app/files/[id]/download/route.ts`.
- Checked: `npm test` 40 passed (3 new), `tsc` and `eslint` clean. In the browser with a temporary client (real login): list,
  empty note refused, request changes with note, approve with confirm, decided cards show name, date and note, both saved in
  the database. Second decision via Core gave `409 already_decided`. Download route: unknown file 404, no cookie goes to /login.
  Test rows removed.
- Not checked: a real file download, 390 px width, light mode, `next build`.
- Testing note: a cookie set from JavaScript cannot replace the httpOnly session cookie, so a browser that is already logged
  in keeps its old session. Use `127.0.0.1` (needs `allowedDevOrigins` in `next.config.ts` while testing) or log out first.

### 7 Dec 2026 (M3.3 [Core] Admin: files)

- Core only. Project page has a Files section: upload (browser to bucket by signed URL), list both ways, download, delete own
  uploads (bytes first, then row). Details in Core's PROGRESS. Not clicked through in a browser.

### 7 Dec 2026 (M3.2 [Core] Admin: needs and approvals)

- Built in Core: the project page has Approvals and What we need sections (add, edit, mark done, delete, see the client's
  decision and note). Details in Core's PROGRESS. The optional file on an approval moved to M3.3.
- Checked: `tsc`, `eslint`, `npm test` (67) and live database checks. Not clicked through in a browser.

### 7 Dec 2026 (M3.1 [Core] Migration and storage)

- Core only. Tables `needs`, `approvals`, `files` and private bucket `portal-files` (25 MB) are live; types updated.
  Details in Core's PROGRESS. Decided approvals are locked by a database trigger. Storage objects are not removed when
  rows are deleted: M3.3 and M4 must do that.

### 7 Dec 2026 (M2.8 Milestone 2 check)

- Core: `npm test` 67 passed; `tsc` and `eslint` clean; `tests/portal-projects.live.mjs` all 12 checks passed against the
  dev server and live database (A gets 404 on B's project, milestones and updates; drafts hidden; bad secret/token 401).
- Portal in the browser (two temporary clients, A's session): A's overview, milestones and updates load; B's id gives the
  404 page and no B text. At 390 px (iframe) all three pages have no sideways scroll. Portal `npm test` 37 passed, `tsc`
  and `eslint` clean. Test rows removed.
- Found and fixed: update dates were not shown (`Card` hides `description` without a title). Date now rendered in `updates.tsx`.
- Not checked: light mode, a real phone, the Pay button click, `next build`.

### 7 Dec 2026 (M2.7 updates page)

- `/p/[projectId]/updates` lists published updates newest first (date plus text). Plain text with line breaks; web
  addresses (http/https only) become links opening in a new tab; never HTML. Nav now has an Updates link. No contract change.
- Code: `features/projects/linkify.ts` (pure splitter, tested), `updates.tsx`, `getUpdates` in `lib/core.ts`.
- Checked: `npm test` 37 passed (4 new), `tsc` and `eslint` clean. Not checked in a browser or at 390 px; `next build` not run.

### 6 Dec 2026 (M2.1 projects, milestones, updates tables, Core)

- Core migration `20261206000000_portal_projects.sql` applied; 15 live checks passed. No contract change. Details in
  Core's PROGRESS (currency default USD is a guess; reorder note for M2.2).

### 6 Dec 2026 (M1.8 Milestone 1 check)

- Core `npm test` 57 passed; `tsc` and `eslint` clean in Core and in the portal.
- `tests/portal-auth.live.mjs` against the dev server and live database: all auth cases passed (right login, wrong
  passcode, unknown username, 6th try locked, disabled, expired and revoked tokens, bad secret, passcode change
  revokes other sessions, per-IP limit). Test rows removed.
- Browser (temporary client, removed after): logged-out `/` goes to `/login`; login, forced `/welcome` change, home,
  logout back to `/login` all worked. At 390 px (measured in a 390 px iframe, since the window would not resize)
  `/login` and `/` have no sideways overflow.
- Not re-checked this session (done in M1.7): wrong-details, lockout and disabled messages in the UI, `/welcome` at
  390 px. The last step (log in again with the new passcode) was stopped by Danish, so it is untested in the browser.
- Seen: the very first login after starting the dev servers showed "Something went wrong" (Core's first login took
  10 s to compile; the portal's call gave up and the retry worked). Dev cold start only; may matter at deploy (M4.4).
  The Next dev badge also showed "1 Issue" on `/login`; not looked at.

### 6 Dec 2026 (M1.7 login, first-login passcode, logout)

- `/login`, `/welcome`, logout and a placeholder `/` (client name) until M2. Logic in `src/features/auth`.
  Design and plan in `docs/superpowers/`. No contract change.
- A cookie is not proof of login: `src/proxy.ts` only turns away visitors without one, and every protected page
  calls `requireClient()` (asks Core). New pages must do the same.
- The portal trims spaces around every passcode it sends.
- Checked: 29 unit tests, `tsc`, `eslint`, `next build`. In the browser against Core: logged out to `/login`, wrong
  passcode, forced change (mismatch, too short, saved), old passcode refused, new one lands on `/`, logout, reset in
  Core while logged in, disable while logged in and at login, lockout message, passcode pasted with spaces. Test
  client removed.
- Review fix: logout is now a plain form post to `POST /logout` (`src/app/logout/route.ts`). With a Server Action
  redirect, Next kept the previous page hidden in the document, client name included. Checked in the browser: gone
  after logout, and Back stays on `/login`. **M2:** anything that ends a session must load a new page.
- Left from the review (minor, look at in M1.8): logout waits up to 10 s if Core is down; `/welcome` shows its
  heading before Core answers; no `/welcome` tests for locked, `bad_secret` or `weak_passcode`; the hidden username
  field may be skipped by some password managers; the passcode fields all clear after an error.
- 390 px was checked in a 390 px frame (the browser window would not resize): no sideways scroll.
- Not checked: the unreachable-Core message on screen (unit tested), a real phone, the `Secure` cookie on https (M4.4).

### 6 Dec 2026 (M1.6 shell and Core client)

- Copied Core's `form.tsx`, `toast.tsx`, `monogram.tsx` and `utils.ts` (brand CSS was already identical).
- `src/lib/core.ts`: `getMe(token)`, `login(input, ip)`, `visitorIp(headers)`. Calls return a result and do not throw
  for Core or network errors; codes `unreachable` and `bad_response` are the portal's own. 10 s timeout, no cache,
  redirects refused.
- `src/lib/env.ts`: `CORE_API_URL` and `PORTAL_API_SECRET` are required; the server exits on start without them.
- `/dev/me` shows Core's answer to a call with no session; 404 in production.
- Visitor IP is `x-real-ip`, else the last `x-forwarded-for` entry. Check against the real host in M4.4.
- Checked: 17 unit tests, `tsc`, `eslint`, `next build`; `/dev/me` showed `401 no_session` from the running Core in
  the browser; production start gave `/dev/me` 404 and exited with code 1 when `CORE_API_URL` was empty.
- Not checked: 390 px width (the browser window would not resize), the toast and the unreachable state on screen.

### 5 Dec 2026 (M1.4 auth endpoints, Core)

- Core now serves login, logout, me and passcode under `/api/portal/`.
- PORTAL-API changed: login must send `x-portal-client-ip` (noted on M1.6); `400 bad_request`, `500 server_error`;
  `423 locked` also on passcode change, `retryAt` inside `error`; unknown usernames lock like real ones.
- Checked: 41 unit tests and 34 live checks in Core passed (test rows removed), `tsc` and `eslint` clean.
- For M4.4: Core must run as a single instance (see Core's PROGRESS "Client portal API").

### 5 Dec 2026 (M1.3 auth library and guard, Core; one project per client)

- Decision: one client has one project (PLAN, MILESTONES M2.1/M2.2/M2.5, PORTAL-API note updated). API paths unchanged.
- Core `src/features/portal/`: passcode hashing, session tokens, the API guard and the error shape. Core's proxy
  now lets `/api/portal/*` past the admin login. Details in Core's PROGRESS.
- Checked: 15 unit tests, the guard against the live database (6 checks, test rows removed), proxy status codes on
  the running dev server, `tsc` and `eslint` clean in Core.

### 5 Dec 2026 (M1.2 clients and logins, Core)

- Core migration `20261205000000_portal_clients.sql`: `clients`, `portal_users`, `portal_sessions`, `portal_events`,
  applied to the live project. DB types updated. Details in Core's PROGRESS.
- Checked: 26 live checks (access, constraints, defaults, delete behaviour) passed and test rows were removed;
  RLS on with no policies; `tsc` and `eslint` clean in Core.

### 5 Dec 2026 (M1.1 repo and env)

- `git init` (branch `main`) and first commit. `PORTAL_API_SECRET` set to the same new value in both apps'
  `.env.local`; added to Core's `.env.example`. Created the portal's `.env.local` from its example.
- Checked: `npm install` (0 vulnerabilities), both dev servers up together (Core 3000 `/login` 200, portal 3001
  `/` 200), `tsc` and `eslint` clean in the portal, `.env.local` ignored by git.
- Not checked: nothing clicked in a browser. No portal-to-Core call exists yet (M1.6).

### 4 Dec 2026 (setup)

- Created `D:\ivoro\client_portal` with `create-next-app@16.4.6` (TypeScript, Tailwind 4.3, App Router, src dir),
  matched to Core's versions and `next.config.ts`. Dev and start run on port 3001 so Core keeps 3000.
- Copied Core's `globals.css` (brand colours), switched the font to Manrope, set `noindex`, removed demo SVGs.
- Wrote PLAN (architecture, data model, decisions, backlog), MILESTONES (4 milestones, 30 tasks), PORTAL-API
  (contract with Core), CLAUDE.md (session rules) and `/resume` and `/handoff` commands.
- Added `D:\ivoro\ivoro-platform.code-workspace` to open Core and the portal in one VS Code window.
- Linked from Core: Core's CLAUDE.md and PROGRESS now point here.
- Not run: `npm install`, `dev`, `tsc`, `eslint` (no install on the computer yet).
