# Client Portal: milestones and tasks

Four milestones. Each task is sized to fit **one Claude session**. Work top to bottom. Tick a task (`[x]`) only
when its "Done when" is true and checked, then write it in `docs/PROGRESS.md`.

Tags: **[Core]** = work in `../ivoro-core`, **[Portal]** = work in this repo, **[Both]** = both.
Read `docs/PLAN.md` for the why and `docs/PORTAL-API.md` before any API work.

---

## Milestone 1: Foundation and login

Goal: a client can log in at the portal with a login Danish created in Core, and log out.

- [x] **M1.1 [Both] Repo and env setup**
  `git init` in this repo and a first commit. Add `PORTAL_API_SECRET` to both apps' `.env.local` and Core's
  `.env.example`. Run `npm install` and `npm run dev` here (port 3001) with Core running on 3000.
  Done when: both apps run side by side, git has a first commit.
- [x] **M1.2 [Core] Migration: clients and logins**
  New migration with `clients`, `portal_users`, `portal_sessions`, `portal_events` (see PLAN data model), RLS on,
  no policies, grants revoked. Update hand-written DB types. Apply with the CLI (Core's PROGRESS explains how).
  Done when: tables exist in the live project, `tsc` clean in Core.
- [x] **M1.3 [Core] Portal auth library and API guard**
  `src/features/portal/auth.ts`: scrypt hash and verify, random session token, SHA-256 token hash.
  `src/features/portal/guard.ts`: checks `x-portal-secret` (constant-time compare), loads the session from the
  Bearer token, returns `{ user, client }` or a 401. Shared error shape from PORTAL-API.md.
  Done when: unit checks for hash/verify, wrong secret, expired and revoked token all pass.
- [x] **M1.4 [Core] Auth endpoints**
  `POST /api/portal/auth/login`, `POST /api/portal/auth/logout`, `GET /api/portal/me`,
  `POST /api/portal/auth/passcode`. Lockout after 5 fails for 15 minutes, per-IP rate limit, events logged.
  Done when: every case in PORTAL-API.md "Auth" answers as written (test with curl or a script).
- [x] **M1.5 [Core] Clients area (admin)**
  Nav item **Clients**. List, create client (optionally linked to a CRM lead), client page with: create login
  (passcode generated and shown once with a Copy button), reset passcode, disable login, last login.
  Done when: Danish can create a client and a login in the UI.
- [x] **M1.6 [Portal] Shell and Core client**
  Copy Core's UI kit (`form.tsx`, `toast.tsx`, `brand/monogram.tsx`) and brand styles. `src/lib/core.ts`
  (server-only `fetch` wrapper that adds both headers and maps errors;
  on login it also sends the visitor's IP as `x-portal-client-ip`). `src/lib/env.ts` checks env on start.
  Done when: a dev page can call `GET /api/portal/me` and shows the 401 nicely.
- [x] **M1.7 [Portal] Login, session, logout, first-login passcode**
  `/login`, `/welcome` (set new passcode), cookie `ivoro_portal`, `src/proxy.ts` sends logged-out visitors to
  `/login`, logout button. Clear messages for wrong details, lockout and disabled login.
  Done when: full flow works in the browser: login, forced passcode change, logout, login again.
- [x] **M1.8 [Both] Milestone 1 check**
  Run the checks in PORTAL-API.md "Auth", click through on desktop and at 390 px wide, `tsc` and `eslint` clean
  in both apps. Write results in PROGRESS log.

## Milestone 2: Projects, milestones and updates

Goal: the client sees their project, its milestones with payment status, and progress updates.

- [x] **M2.1 [Core] Migration: projects, milestones, updates**
  Tables from PLAN (`projects.client_id` unique: one project per client), position ordering for milestones, money as integer cents. Types updated.
- [x] **M2.2 [Core] Admin: projects and milestones**
  On the client page: add/edit the client's one project (status, phase, next step, dates). Project page: milestone editor
  (add, reorder, edit scope, amount, status, payment link, mark paid with date).
- [x] **M2.3 [Core] Admin: updates composer**
  Write, edit, publish and unpublish updates on the project page.
- [x] **M2.4 [Core] API: projects, milestones, updates**
  `GET /api/portal/projects`, `GET /api/portal/projects/:id`, `.../milestones`, `.../updates`. Scoped to the
  session's client; another client's id returns 404.
- [x] **M2.5 [Portal] Overview**
  Login goes straight to the client's project overview (no switcher). Overview:
  phase, next step, current milestone, latest update (approvals and needs show as "coming soon" until M3).
- [x] **M2.6 [Portal] Milestones and payments page**
  Each milestone with scope, status chip, amount, Pay button (opens `payment_url` in a new tab), Paid date.
- [x] **M2.7 [Portal] Updates page**
  Newest first, plain text with line breaks and links.
- [x] **M2.8 [Both] Milestone 2 check**
  Two test clients: A never sees B's projects (try B's ids directly). Mobile check, `tsc`/`eslint` clean.

## Milestone 3: Approvals, requests and files

Goal: the client approves work, sends what we need, and exchanges files.

- [x] **M3.1 [Core] Migration and storage**
  Tables `needs`, `approvals`, `files`. Private Storage bucket `portal-files`, path
  `client/<clientId>/project/<projectId>/<fileId>-<safeName>`. Types updated.
- [x] **M3.2 [Core] Admin: needs and approvals**
  Project page: add needs (title, details, due date), mark done. Request an approval (title, details, link,
  optional file, optional milestone). See the client's decision and note.
  (Optional file on an approval moved to M3.3: it needs the upload code.)
- [x] **M3.3 [Core] Admin: files**
  Upload deliverables to a project, list all files both ways, download, delete own uploads.
- [x] **M3.4 [Core] API: needs, approvals, files**
  Endpoints from PORTAL-API.md: list needs, mark need sent, list approvals, decide approval, upload URL,
  complete upload, download URL. Decision is final once made (409 on a second try). 25 MB limit.
- [x] **M3.5 [Portal] Approvals page**
  Pending first. Approve, or Request changes with a required note. Confirm before sending. Decided ones show
  who decided and when.
- [x] **M3.6 [Portal] What we need page**
  Checklist, upload files into a need, "Mark as sent".
- [x] **M3.7 [Portal] Files page and Overview widgets**
  Files list with download, upload outside a need. Overview now shows real pending approvals and open needs.
- [x] **M3.8 [Both] Milestone 3 check**
  Upload and download both ways, 25 MB limit, wrong client cannot get a signed URL, double decision refused.

## Milestone 4: Hardening and launch

Goal: safe, polished, live at portal.ivoro.dev, ready for the first real client.

- [x] **M4.1 [Both] Security pass**
  Go through every `/api/portal/*` route: secret check, session check, client scope, input validation, size
  limits. Security headers on the portal (CSP, frame-ancestors none, no-referrer). Sessions revoked on passcode
  reset and disable. Write the test list and results in PROGRESS.
- [x] **M4.2 [Core] Activity view**
  On the client page: recent `portal_events` (logins, approvals, uploads), so Danish sees what the client did.
- [x] **M4.3 [Portal] Polish pass**
  Empty states, skeletons, error toasts, 390 px mobile, keyboard use, `/help` page with plain instructions.
- [ ] **M4.4 [Both] Deploy**
  Core must run as one instance (its login limits queue in memory), or move those counts into the database first.
  Portal deployed (same host as Core), domain `portal.ivoro.dev`, env set on both, production smoke test with a
  test client, then delete the test client.
- [x] **M4.5 [Core] Onboarding kit**
  A Copy button in Core that builds the welcome message (portal link + username; passcode sent separately).
- [x] **M4.6 [Both] Demo client and close-out**
  A clearly labelled **demo** client with made-up sample data for sales calls (never shown as a real client).
  Update both apps' PROGRESS files, mark v1 done, move leftovers to PLAN backlog.

---

## After v1

See "Not in v1" in `docs/PLAN.md`. Start v2 only after the portal has been used by one real client.
