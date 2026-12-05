# M1.7: login, session, logout, first-login passcode

Approved 6 Dec 2026. Portal only. Contract: `docs/PORTAL-API.md` (unchanged).

## Intent

A client logs in with the username and passcode Danish created in Core, sets their own passcode the first time,
and can log out.

## Goals and non-goals

- Goals: `/login`, `/welcome`, cookie `ivoro_portal`, `src/proxy.ts`, logout, clear messages for wrong details,
  lockout and disabled login.
- Non-goals: project pages (M2), changing the passcode later by choice, "forgot passcode", security headers (M4).
- Anti-goals: a redirect loop on a dead session; the session token reaching browser JavaScript; passcodes or
  tokens in logs.

## Approaches

One sensible way: the plan and the API contract already settle cookie, hosting and endpoints. The one real
choice is what counts as logged in. Cookie presence alone would loop when a session is reset or disabled, and
asking Core inside the proxy would add a second call to every request. So the proxy only turns away visitors
with no cookie, and pages ask Core.

## Design

- `src/proxy.ts`: no cookie means redirect to `/login`. It never redirects away from `/login`.
- Every protected page calls `getMe`. A 401 sends the visitor to `/login`.
- `/login`: if the cookie's session is still good, go to `/`. Otherwise show the form, with "Lost your passcode?
  Message us and we'll reset it." A new login replaces any old cookie.
- `/welcome`: current passcode, new passcode, new passcode again, plus logout. While `mustChangePasscode` is true,
  other protected pages redirect here. Once it is false, `/welcome` redirects to `/`.
- `/`: client name and a logout button. Placeholder until M2.
- Lockout message: "try again in about N minutes", from `retryAt`.
- Cookie: httpOnly, SameSite=Lax, secure in production, path `/`, expires at the session's `expiresAt`.
- Server Actions; logic in `src/features/auth`, with unit tests.

## Check

Full flow in the browser with a temporary client created in Core: login, forced change, logout, login again,
wrong details, lockout, disabled. Desktop and 390 px. Remove the test rows after.

## Left to the builder

File layout, wording, styling (reuse the copied UI kit).
