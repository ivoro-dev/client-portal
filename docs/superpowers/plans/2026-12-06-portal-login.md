# M1.7 Portal Login Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A client logs in, sets their own passcode the first time, and logs out.

**Architecture:** Pure logic in `src/features/auth` (unit tested with a mocked `fetch`), thin Server Actions that
write the cookie, and pages that ask Core `/me` who is logged in. The proxy only turns away visitors with no cookie.

**Tech Stack:** Next 16.4.6 (`cacheComponents`), React 19.3, TypeScript, Tailwind 4, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-06-portal-login-design.md`; contract `docs/PORTAL-API.md`.

All paths are in `D:\ivoro\client_portal`.

## Global Constraints

- No new packages. No Supabase client. Core is called only from the server, through `src/lib/core.ts`.
- This Next version is new: read `node_modules/next/dist/docs/` before using an API.
- Cookie `ivoro_portal`: `httpOnly`, `sameSite: "lax"`, `secure` in production, `path: "/"`, `expires` = Core's `expiresAt`.
- Never log passcodes, tokens, headers or bodies. The token never reaches browser JavaScript.
- Anything reading `cookies()` or `searchParams` sits inside `<Suspense>`.
- User-facing text: plain English, short, no em dashes, no buzzwords.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A passcode pasted with spaces or a newline around it: still logs in (portal trims every passcode it sends).
2. Core is down while a logged-in client opens a page: an error message, cookie kept, no redirect.
3. Core answers `401 bad_secret` on a page: same as above, not treated as logged out.
4. Wrong current passcode on `/welcome` (also a 401): stays on the form, still logged in.
5. Session revoked while the `/welcome` form is open: goes to `/login`.

---

### Task 1: Logic (cookie rules, Core calls, sign in, passcode change, page gate)

**Files:**
- Create: `src/features/auth/session.ts` (no imports; the proxy uses it), `src/features/auth/flow.ts` (`server-only`)
- Modify: `src/lib/core.ts` (two calls)
- Test: `src/features/auth/session.test.ts`, `src/features/auth/flow.test.ts`

**Interfaces:**
- Consumes: `login`, `getMe`, `Me`, `CoreError`, `CoreResult`, `callCore` from `@/lib/core`.
- Produces:

```ts
// lib/core.ts
logout(token: string): Promise<CoreResult<undefined>>                  // POST /api/portal/auth/logout
changePasscode(token: string, input: { current: string; next: string }) // POST /api/portal/auth/passcode

// session.ts
export const SESSION_COOKIE = "ivoro_portal";
cookieOptions(expiresAt: string, production: boolean): { httpOnly: true; sameSite: "lax"; secure: boolean; path: "/"; expires: Date }
needsLogin(pathname: string, hasCookie: boolean, production: boolean): boolean

// flow.ts
export type FormState = { error?: string; username?: string };
signIn(form: FormData, ip: string | undefined, now?: Date):
  Promise<{ ok: true; token: string; expiresAt: string; to: "/" | "/welcome" } | { ok: false; state: FormState }>
setPasscode(token: string, form: FormData, now?: Date):   // fields: current, next, repeat
  Promise<{ ok: true } | { ok: false; state: FormState } | { ok: false; endedTo: string }>
endedPath(error: CoreError): "/login" | "/login?reason=disabled" | null   // 'no_session' | 'disabled' | anything else
gate(result: CoreResult<Me>, page: "home" | "welcome"): { redirect: string } | { me: Me } | { error: string }
```

Rules:
- `needsLogin`: false with a cookie; false for `/login`; false for `/dev/...` only when not production; else true.
- `signIn`: empty username or passcode answers `Enter your username and passcode.` without calling Core.
  Trim the passcode. Keep `username` in the error state.
- `setPasscode`: trim all three. Any empty: `Fill in all three fields.` `next !== repeat`:
  `The two new passcodes don't match.` Neither calls Core. Length and "same as current" are Core's checks.
- Locked (with `retryAt`): `Too many wrong tries. Please try again in about N minutes.`,
  `N = max(1, ceil((retryAt - now) / 60000))`, `1 minute` singular. Every other error shows Core's `message`.
- `gate`: `endedPath` first; other errors give `{ error: message }`. `home` with `mustChangePasscode` redirects to
  `/welcome`; `welcome` without it redirects to `/`.

- [ ] **Step 1: Write the failing tests**

`session.test.ts`:

```ts
test("only visitors with no cookie are sent to login", () => {
  assert.equal(needsLogin("/", false, true), true);
  assert.equal(needsLogin("/welcome", false, true), true);
  assert.equal(needsLogin("/", true, true), false);
  assert.equal(needsLogin("/login", false, true), false);
  assert.equal(needsLogin("/dev/me", false, false), false);
  assert.equal(needsLogin("/dev/me", false, true), true);
});

test("the cookie is hidden from scripts and ends with the session", () => {
  assert.deepEqual(cookieOptions("2027-01-05T10:00:00.000Z", true), {
    httpOnly: true, sameSite: "lax", secure: true, path: "/", expires: new Date("2027-01-05T10:00:00.000Z"),
  });
  assert.equal(cookieOptions("2027-01-05T10:00:00.000Z", false).secure, false);
});
```

`flow.test.ts` (mock `fetch` as `src/lib/core.test.ts` does; `form({...})` builds a `FormData`;
`refuse(status, code, extra)` answers `{ error: { code, message: "Core says " + code, ...extra } }`):

```ts
test("signs in and sends a first login to /welcome", async () => {
  coreAnswers(() => Response.json({ token: "t", expiresAt: "2027-01-05T10:00:00.000Z", mustChangePasscode: true }));
  assert.deepEqual(await signIn(form({ username: "acme", passcode: "  abc123def456\n" }), "1.2.3.4"),
    { ok: true, token: "t", expiresAt: "2027-01-05T10:00:00.000Z", to: "/welcome" });
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), { username: "acme", passcode: "abc123def456" });
  assert.equal(calls[0].headers.get("x-portal-client-ip"), "1.2.3.4");
});
// plus: mustChangePasscode false gives to: "/"

test("does not call Core with an empty field", async () => {
  assert.deepEqual(await signIn(form({ username: "acme", passcode: "  " }), undefined),
    { ok: false, state: { error: "Enter your username and passcode.", username: "acme" } });
  assert.equal(calls.length, 0);
});

test("shows Core's message for wrong details and a disabled login", /* 401 wrong_details, 401 disabled:
  state.error is "Core says <code>", state.username kept */);

test("says how long a lock lasts", async () => {
  const now = new Date("2026-12-06T12:00:00.000Z");
  // retryAt 12:14:10 -> "about 15 minutes"; retryAt 11:59:00 -> "about 1 minute"
  // full text: "Too many wrong tries. Please try again in about 15 minutes."
});

test("changes the passcode", /* 204: { ok: true }; body { current, next } trimmed; bearer token sent */);

test("checks the form before calling Core", /* missing field, mismatch: exact messages above, calls.length 0 */);

test("a wrong current passcode stays on the form", async () => {
  coreAnswers(() => refuse(401, "wrong_details"));
  assert.deepEqual(await setPasscode("t", good), { ok: false, state: { error: "Core says wrong_details" } });
});

test("a session that ended sends the client to login", /* 401 no_session -> endedTo "/login";
  401 disabled -> endedTo "/login?reason=disabled" */);

test("gate", () => {
  assert.deepEqual(gate(ok(true), "home"), { redirect: "/welcome" });
  assert.deepEqual(gate(ok(false), "home"), { me: me(false) });
  assert.deepEqual(gate(ok(true), "welcome"), { me: me(true) });
  assert.deepEqual(gate(ok(false), "welcome"), { redirect: "/" });
  assert.deepEqual(gate(err(401, "no_session"), "home"), { redirect: "/login" });
  assert.deepEqual(gate(err(401, "disabled"), "home"), { redirect: "/login?reason=disabled" });
  assert.deepEqual(gate(err(0, "unreachable"), "home"), { error: "msg" });
  assert.deepEqual(gate(err(401, "bad_secret"), "home"), { error: "msg" });
});
```

- [ ] **Step 2:** `npm test` fails: cannot find `./session` and `./flow`.
- [ ] **Step 3:** Implement the two modules and the two Core calls.
- [ ] **Step 4:** `npm test` passes (17 old tests plus the new ones).
- [ ] **Step 5:** Commit `M1.7: login logic`.

### Task 2: Proxy, actions, pages

**Files:**
- Create: `src/proxy.ts`, `src/features/auth/actions.ts` (`"use server"`), `src/features/auth/current.ts`
  (`server-only`), `src/features/auth/login-form.tsx`, `src/features/auth/passcode-form.tsx`,
  `src/features/auth/logout-button.tsx`, `src/features/auth/auth-shell.tsx`, `src/app/login/page.tsx`,
  `src/app/welcome/page.tsx`, `public/brand/ivoro-wordmark-gold.svg` (copy from Core)
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: everything Task 1 produces; `visitorIp` from `@/lib/core`.
- Produces:

```ts
// actions.ts
loginAction(prev: FormState, form: FormData): Promise<FormState>
passcodeAction(prev: FormState, form: FormData): Promise<FormState>
logoutAction(): Promise<void>
// current.ts
sessionToken(): Promise<string | undefined>
requireClient(page: "home" | "welcome"): Promise<{ me: Me } | { error: string }>  // redirects itself
```

Behaviour:
- `proxy`: `needsLogin(...)` true redirects to `/login`. Matcher excludes `_next/static`, `_next/image`,
  `favicon.ico`, `brand/`. It never redirects away from `/login`.
- `loginAction`: `visitorIp(await headers())`, `signIn`, set the cookie, `redirect(to)`.
- `passcodeAction`: no cookie redirects to `/login`; `ok` redirects to `/`; `endedTo` deletes the cookie and redirects.
- `logoutAction`: call Core `logout`, delete the cookie whatever Core answers, redirect to `/login`.
- `/login`: if there is a token and `getMe` succeeds, `redirect("/")`. Show the disabled notice
  `This login is turned off. Message us if you need it back.` when `reason=disabled`. Under the form:
  `Lost your passcode? Message us and we'll reset it.`
- `/welcome`: heading `Set your passcode`, text `Choose one only you know, at least 10 characters.`, fields
  `Current passcode`, `New passcode`, `New passcode again` (`autoComplete` `current-password`, `new-password`,
  `new-password`), button `Save passcode`, and logout.
- `/`: `client.company ?? client.name`, `Signed in as {displayName}`, `Your project will appear here soon.`, logout.
- `{ error }` from `requireClient` renders the message with a logout button.
- Forms use `useActionState` as Core's `login-form.tsx` does, with `Button pending` (gold `primary`) and
  `FormMessage`. Login field names `username`, `passcode`; `autoCapitalize="none"` on username.

- [ ] **Step 1:** Read the Next docs for `proxy`, `cookies`, `headers`, `redirect` and forms with Server Actions.
- [ ] **Step 2:** Write the files above.
- [ ] **Step 3:** `npm test`, `npx tsc --noEmit`, `npx eslint`, `npm run build` all clean.
- [ ] **Step 4:** Commit `M1.7: login, welcome, logout`.

### Task 3: Browser check and docs

**Files:**
- Modify: `docs/MILESTONES.md`, `docs/PROGRESS.md`, `../ivoro-core/docs/PROGRESS.md`

- [ ] **Step 1:** With Core on 3000 and the portal on 3001, create a temporary client and login in Core (Clients area).
- [ ] **Step 2:** In the browser: logged out `/` goes to `/login`; wrong passcode; right passcode goes to
  `/welcome`; `/` sends back to `/welcome`; mismatch and short passcode; save; logout; old passcode refused;
  login with the new one lands on `/`.
- [ ] **Step 3:** Reset the passcode in Core while logged in, reload: `/login`, no loop. Disable: the disabled
  message. Five wrong tries: the lock message with minutes.
- [ ] **Step 4:** Check `/login`, `/welcome`, `/` at 390 px wide, no sideways scroll.
- [ ] **Step 5:** Remove the temporary client and its login, sessions and events.
- [ ] **Step 6:** Tick M1.7 only if steps 2 and 3 passed. Add Log entries (checked and not checked), set
  "Next task" to M1.8, clear Handoff, commit.
