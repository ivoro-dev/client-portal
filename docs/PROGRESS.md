# Client Portal: progress

Read this first in every session. It is the memory between sessions: chat history is not.
Keep it short. "Handoff" is overwritten each time; "Log" only grows (roll entries older than 2 weeks into one
summary line each).

## Current state (5 Dec 2026)

| Area | Status |
| --- | --- |
| Next.js 16.4.6 scaffold (port 3001), brand CSS from Core, placeholder home page | Done, installed, runs on 3001 |
| Docs: PLAN, MILESTONES, PORTAL-API, this file | Done |
| Milestone 1: Foundation and login | M1.1 to M1.4 done |
| Milestone 2: Projects, milestones and updates | Not started |
| Milestone 3: Approvals, requests and files | Not started |
| Milestone 4: Hardening and launch | Not started |
| Git | Repo on `main`, no remote |

## Next task

**M1.5 [Core] Clients area (admin)** (see `docs/MILESTONES.md`).

## Handoff

Overwrite this section at every checkpoint (see CLAUDE.md). If a session ends mid-task, the next one starts here.

- Task in progress: none
- Done so far in this task: n/a
- Exact next step: n/a (start the next task)
- Files touched but not finished: none
- Open questions for Danish: none

## Log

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
