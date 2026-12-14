# Client Portal: plan

What we are building, how it fits with Ivoro Core, and the decisions behind it. Settled 4 Dec 2026.
Change a decision only on a real reason, and write the change in the "Decisions" table with the date.

## What it is

A private website at **portal.ivoro.dev** where an Ivoro client follows their project: where it stands, what
each milestone costs and whether it is paid, what needs their approval, what we need from them, shared files
and progress updates.

Danish controls everything from **Ivoro Core** (core.ivoro.dev). He creates the client, their login, projects,
milestones, updates, approval requests and file requests in Core. The client only sees and answers.

Why it matters for the business: it makes a one-person studio look and run like a studio, it protects scope
(approvals are timestamped), it supports "paid per milestone", and it is live proof of the "client portals"
service on the Ivoro services list.

## Architecture

```
Client's browser ──> portal.ivoro.dev (Next.js, this repo, NO database keys)
                          │  server-to-server only
                          │  headers: x-portal-secret + Authorization: Bearer <session token>
                          ▼
                     core.ivoro.dev /api/portal/*  (Ivoro Core)
                          │  secret key, server only
                          ▼
                     Supabase (Postgres + Storage, private bucket "portal-files")
```

Rules:

1. **The portal never holds Supabase keys.** All data goes through Core's `/api/portal/*` routes. If the portal is
   ever broken into, the CRM and the database key stay safe.
2. **Core scopes every query to the logged-in client.** A route never trusts an id from the portal alone; it checks
   the record belongs to the session's client. A record from another client returns 404, never 403.
3. **Only the portal server calls Core.** Every call carries `x-portal-secret` (shared env value). The browser never
   calls Core directly.
4. **Files move directly between the browser and Supabase Storage** through short-lived signed URLs that Core
   creates. Files never pass through the portal server.
5. The full request and response formats live in `docs/PORTAL-API.md`. That file is the contract between the two
   apps. Change it first, then both sides.

## Login

- Danish creates a login in Core: username plus a generated passcode, shown once. He sends both to the client
  himself (two separate messages is safer than one).
- Core stores only a hash of the passcode (Node `crypto.scrypt`, random salt). No extra package.
- On first login the client must set a new passcode (`must_change_passcode`).
- 5 wrong tries lock the username for 15 minutes. Login is also rate limited per IP.
- Core issues a random session token, stores only its SHA-256 hash in `portal_sessions`, and returns the token
  once. The portal keeps it in an httpOnly, secure, SameSite=Lax cookie `ivoro_portal`. Sessions last 30 days and
  Danish can revoke them (disable login or reset passcode revokes all sessions for that user).
- No "forgot passcode" link. The login page says: "Lost your passcode? Message us and we'll reset it."

## Data model (new tables in Core's Supabase, added by Core migrations)

| Table | Purpose | Key columns |
| --- | --- | --- |
| `clients` | A paying client (a company) | `id`, `lead_id` (nullable, link to CRM lead), `name`, `company`, `archived_at` |
| `portal_users` | A person who can log in | `client_id`, `username` (unique, lowercase), `passcode_hash`, `display_name`, `email`, `must_change_passcode`, `failed_attempts`, `locked_until`, `last_login_at`, `disabled_at` |
| `portal_sessions` | Login sessions | `portal_user_id`, `token_hash`, `expires_at`, `revoked_at`, `last_seen_at` |
| `projects` | The client's piece of work, one per client | `client_id` (unique), `name`, `status` (planning, active, paused, done), `phase`, `next_step`, `started_on`, `target_date` |
| `milestones` | Paid steps of a project | `project_id`, `position`, `title`, `scope`, `amount_cents`, `currency`, `status` (planned, in_progress, awaiting_approval, approved), `payment_status` (unpaid, invoiced, paid), `payment_url`, `due_on`, `paid_on` |
| `updates` | Progress posts | `project_id`, `body`, `published_at` |
| `needs` | "What we need from you" items | `project_id`, `title`, `details`, `status` (open, sent, done), `due_on` |
| `approvals` | Things the client must approve | `project_id`, `milestone_id` (nullable), `title`, `details`, `link_url`, `status` (pending, approved, changes_requested), `client_note`, `decided_at`, `decided_by` |
| `files` | Shared files | `project_id`, `need_id` / `approval_id` (nullable), `uploaded_by` (ivoro, client), `storage_path`, `name`, `size_bytes`, `mime`, `upload_status` (pending, ready) |
| `portal_events` | Activity log | `portal_user_id`, `client_id`, `type` (login, login_failed, passcode_changed, approval_decided, file_uploaded, need_sent), `meta` jsonb |

Same rules as the CRM: RLS on, no policies, anon/authenticated revoked. Status rules enforced in Core actions
and, where cheap, in DB triggers. Never branch code on a label.

## Portal pages (v1)

| Page | Path | Shows |
| --- | --- | --- |
| Login | `/login` | Username, passcode, "Lost your passcode? Message us" |
| Set passcode | `/welcome` | Forced on first login |
| Overview | `/p/[projectId]` | Phase, next step, current milestone, pending approvals, open needs, latest update |
| Milestones & payments | `/p/[projectId]/milestones` | Each milestone: scope, status, amount, Pay button (payment link), Paid |
| Approvals | `/p/[projectId]/approvals` | Approve or Request changes (a note is required for changes). Locked once decided |
| What we need | `/p/[projectId]/needs` | Checklist with uploads and a "Sent" button |
| Files | `/p/[projectId]/files` | Everything shared both ways, newest first |
| Updates | `/p/[projectId]/updates` | Progress posts, newest first |
| Help | `/help` | How to use the portal, how to reach us |

Each client has one project, so login lands straight on its overview. There is no project switcher.

## Core side (v1)

A new **Clients** area in Core's nav: client list, client page (logins, projects, activity), project page
(milestones editor, updates composer, needs, approval requests, file uploads, client decisions).

## Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 4 Dec 2026 | Separate Next.js app at portal.ivoro.dev, same stack and versions as Core (Next 16.4.6, React 19.3, Tailwind 4.3) | Separate host was asked for; same stack keeps code and UI kit shareable |
| 4 Dec 2026 | Portal has no DB keys; it calls Core's `/api/portal/*` | A break-in on the public app cannot reach the CRM |
| 5 Dec 2026 | One client has one project (replaces the 4 Dec assumption of several) | Keep it simple for now. Lifting it later means dropping one unique rule and adding a switcher |
| 4 Dec 2026 | Username + passcode set by Danish, hashed with scrypt, forced change on first login | Requested by Danish; no email system needed in v1 |
| 4 Dec 2026 | No chat in the portal | Would become one more inbox to watch; conversations stay on email or WhatsApp |
| 4 Dec 2026 | Payments are links (Wise, Payoneer, Stripe link, etc.) plus a Paid flag set by Danish | No payment engine to build or maintain |
| 4 Dec 2026 | Max upload 25 MB per file in v1 | Supabase free tier limits; big files go by link |

## Not in v1 (backlog, v2)

- Support requests (bug form tied to the free month-1 fixes, then paid per request).
- Handover page: which accounts the client owns and where everything lives. Never passwords.
- Email notifications when an approval or need is waiting.
- Several logins per client with roles.
- Invoices generated by Ivoro, time tracking, chat.
- Leftovers from v1 (8 Dec 2026): edit or archive a client; remove stored file bytes when a project or file is deleted and clear pending uploads older than a day;
  log Ivoro's own admin actions in `portal_events`; refuse data routes while `mustChangePasscode` is set; a nonce-based CSP instead of `'unsafe-inline'`;
  move the login limit counts into the database (lets Core run on more than one instance); demo mode that blocks real actions on the demo login.
