import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { getMe, login, visitorIp } from "./core";

// Only the network is faked: `fetch` is the boundary between the portal and Core.

type Call = { url: string; init: RequestInit; headers: Headers };
let calls: Call[] = [];

function coreAnswers(answer: () => Response | Promise<Response>) {
  mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, init, headers: new Headers(init.headers) });
    return answer();
  });
}

beforeEach(() => {
  calls = [];
  process.env.CORE_API_URL = "http://core.test";
  process.env.PORTAL_API_SECRET = "s3cret";
  mock.method(console, "error", () => {});
});
afterEach(() => mock.restoreAll());

const me = { user: { displayName: "A", username: "a", mustChangePasscode: false }, client: { name: "C", company: null, isDemo: false } };

test("sends the secret and the session token, uncached and without following redirects", async () => {
  coreAnswers(() => Response.json(me));
  assert.deepEqual(await getMe("tok"), { ok: true, data: me });

  const [{ url, init, headers }] = calls;
  assert.equal(url, "http://core.test/api/portal/me");
  assert.equal(init.method, "GET");
  assert.equal(headers.get("x-portal-secret"), "s3cret");
  assert.equal(headers.get("authorization"), "Bearer tok");
  assert.equal(headers.get("x-portal-client-ip"), null);
  assert.equal(init.cache, "no-store");
  assert.equal(init.redirect, "error");
  assert.ok(init.signal);
});

test("sends no Authorization header without a token", async () => {
  coreAnswers(() => Response.json(me));
  await getMe();
  assert.equal(calls[0].headers.get("authorization"), null);
});

test("login posts JSON with the visitor's IP and no token", async () => {
  coreAnswers(() => Response.json({ token: "t", expiresAt: "2027-01-01T00:00:00.000Z", mustChangePasscode: true }));
  const result = await login({ username: "a", passcode: "p" }, "203.0.113.7");

  assert.equal(result.ok, true);
  const [{ url, init, headers }] = calls;
  assert.equal(url, "http://core.test/api/portal/auth/login");
  assert.equal(init.method, "POST");
  assert.equal(headers.get("content-type"), "application/json");
  assert.equal(headers.get("x-portal-client-ip"), "203.0.113.7");
  assert.equal(headers.get("authorization"), null);
  assert.deepEqual(JSON.parse(init.body as string), { username: "a", passcode: "p" });
});

test("passes on Core's error code, message and retryAt", async () => {
  const error = { code: "locked", message: "Please wait.", retryAt: "2026-12-06T10:00:00.000Z" };
  coreAnswers(() => Response.json({ error }, { status: 423 }));
  assert.deepEqual(await getMe("tok"), { ok: false, error: { status: 423, ...error } });
});

test("reports an unreachable Core in plain words, and logs why", async () => {
  coreAnswers(() => Promise.reject(new TypeError("fetch failed")));
  const result = await getMe("tok");

  assert.ok(!result.ok);
  assert.equal(result.error.status, 0);
  assert.equal(result.error.code, "unreachable");
  assert.doesNotMatch(result.error.message, /fetch|core/i);
  assert.equal((console.error as unknown as ReturnType<typeof mock.fn>).mock.callCount(), 1);
});

test("an answer that is not the error shape becomes bad_response", async () => {
  for (const body of ["<html>502</html>", "{}", "null", '{"error":"x"}']) {
    mock.restoreAll();
    mock.method(console, "error", () => {});
    coreAnswers(() => new Response(body, { status: 502 }));
    const result = await getMe("tok");
    assert.ok(!result.ok);
    assert.deepEqual([result.error.status, result.error.code], [502, "bad_response"], body);
  }
});

test("a success that is not JSON becomes bad_response", async () => {
  coreAnswers(() => new Response("<html>ok</html>", { status: 200 }));
  const result = await getMe("tok");
  assert.ok(!result.ok);
  assert.equal(result.error.code, "bad_response");
});

test("visitorIp prefers x-real-ip", () => {
  assert.equal(visitorIp(new Headers({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1" })), "203.0.113.7");
});

test("visitorIp takes the last x-forwarded-for entry, since the visitor can fake earlier ones", () => {
  assert.equal(visitorIp(new Headers({ "x-forwarded-for": "6.6.6.6, 203.0.113.7" })), "203.0.113.7");
});

test("visitorIp is undefined when no header says", () => {
  assert.equal(visitorIp(new Headers()), undefined);
  assert.equal(visitorIp(new Headers({ "x-forwarded-for": " " })), undefined);
});
