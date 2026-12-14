import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import type { CoreResult, Me } from "@/lib/core";
import { gate, setPasscode, signIn } from "./flow";

// Only the network is faked: `fetch` is the boundary between the portal and Core.

type Call = { url: string; init: RequestInit; headers: Headers };
let calls: Call[] = [];

function coreAnswers(answer: () => Response) {
  mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, init, headers: new Headers(init.headers) });
    return answer();
  });
}
const refuse = (status: number, code: string, extra: object = {}) =>
  Response.json({ error: { code, message: `Core says ${code}`, ...extra } }, { status });

beforeEach(() => {
  calls = [];
  process.env.CORE_API_URL = "http://core.test";
  process.env.PORTAL_API_SECRET = "s3cret";
  mock.method(console, "error", () => {});
});
afterEach(() => mock.restoreAll());

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const session = (mustChangePasscode: boolean) => ({ token: "t", expiresAt: "2027-01-05T10:00:00.000Z", mustChangePasscode });
const credentials = form({ username: "acme", passcode: "abc123def456" });

test("signs in and sends a first login to /welcome", async () => {
  coreAnswers(() => Response.json(session(true)));
  const result = await signIn(form({ username: "acme", passcode: "  abc123def456\n" }), "1.2.3.4");

  assert.deepEqual(result, { ok: true, token: "t", expiresAt: "2027-01-05T10:00:00.000Z", to: "/welcome" });
  assert.equal(calls[0].url, "http://core.test/api/portal/auth/login");
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), { username: "acme", passcode: "abc123def456" });
  assert.equal(calls[0].headers.get("x-portal-client-ip"), "1.2.3.4");
});

test("sends a later login home", async () => {
  coreAnswers(() => Response.json(session(false)));
  const result = await signIn(credentials, undefined);
  assert.equal(result.ok && result.to, "/");
});

test("does not call Core with an empty field", async () => {
  coreAnswers(() => Response.json(session(false)));
  assert.deepEqual(await signIn(form({ username: "acme", passcode: "  " }), undefined), {
    ok: false,
    state: { error: "Enter your username and passcode.", username: "acme" },
  });
  assert.equal((await signIn(form({ username: " ", passcode: "abc" }), undefined)).ok, false);
  assert.equal(calls.length, 0);
});

test("shows Core's message for wrong details and a disabled login", async () => {
  for (const code of ["wrong_details", "disabled"]) {
    coreAnswers(() => refuse(401, code));
    assert.deepEqual(await signIn(credentials, undefined), {
      ok: false,
      state: { error: `Core says ${code}`, username: "acme" },
    });
    mock.restoreAll();
    mock.method(console, "error", () => {});
  }
});

test("says how long a lock lasts", async () => {
  const now = new Date("2026-12-06T12:00:00.000Z");
  for (const [retryAt, wait] of [
    ["2026-12-06T12:14:10.000Z", "15 minutes"],
    ["2026-12-06T11:59:00.000Z", "1 minute"],
  ]) {
    coreAnswers(() => refuse(423, "locked", { retryAt }));
    const result = await signIn(credentials, undefined, now);
    assert.equal(!result.ok && result.state.error, `Too many wrong tries. Please try again in about ${wait}.`);
    mock.restoreAll();
    mock.method(console, "error", () => {});
  }
});

const good = form({ current: " old-passcode \n", next: " new-passcode-1 ", repeat: "new-passcode-1" });

test("changes the passcode", async () => {
  coreAnswers(() => new Response(null, { status: 204 }));
  assert.deepEqual(await setPasscode("tok", good), { ok: true });
  assert.equal(calls[0].url, "http://core.test/api/portal/auth/passcode");
  assert.equal(calls[0].headers.get("authorization"), "Bearer tok");
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), { current: "old-passcode", next: "new-passcode-1" });
});

test("checks the passcode form before calling Core", async () => {
  coreAnswers(() => new Response(null, { status: 204 }));
  assert.deepEqual(await setPasscode("tok", form({ current: "a", next: "b" })), {
    ok: false,
    state: { error: "Fill in all three fields." },
  });
  assert.deepEqual(await setPasscode("tok", form({ current: "a", next: "new-passcode-1", repeat: "new-passcode-2" })), {
    ok: false,
    state: { error: "The two new passcodes don't match." },
  });
  assert.equal(calls.length, 0);
});

test("a wrong current passcode stays on the form", async () => {
  coreAnswers(() => refuse(401, "wrong_details"));
  assert.deepEqual(await setPasscode("tok", good), { ok: false, state: { error: "Core says wrong_details" } });
});

test("a session that ended sends the client to login", async () => {
  for (const [code, endedTo] of [
    ["no_session", "/login"],
    ["disabled", "/login?reason=disabled"],
  ]) {
    coreAnswers(() => refuse(401, code));
    assert.deepEqual(await setPasscode("tok", good), { ok: false, endedTo });
    mock.restoreAll();
    mock.method(console, "error", () => {});
  }
});

const me = (mustChangePasscode: boolean): Me => ({
  user: { displayName: "A", username: "a", mustChangePasscode },
  client: { name: "C", company: null, isDemo: false },
});
const ok = (must: boolean): CoreResult<Me> => ({ ok: true, data: me(must) });
const err = (status: number, code: string): CoreResult<Me> => ({ ok: false, error: { status, code, message: "msg" } });

test("only Core decides who is logged in and where they go", () => {
  assert.deepEqual(gate(ok(true), "home"), { redirect: "/welcome" });
  assert.deepEqual(gate(ok(false), "home"), { me: me(false) });
  assert.deepEqual(gate(ok(true), "welcome"), { me: me(true) });
  assert.deepEqual(gate(ok(false), "welcome"), { redirect: "/" });
  assert.deepEqual(gate(err(401, "no_session"), "home"), { redirect: "/login" });
  assert.deepEqual(gate(err(401, "disabled"), "home"), { redirect: "/login?reason=disabled" });
  assert.deepEqual(gate(err(0, "unreachable"), "home"), { error: "msg" });
  assert.deepEqual(gate(err(401, "bad_secret"), "home"), { error: "msg" });
});
