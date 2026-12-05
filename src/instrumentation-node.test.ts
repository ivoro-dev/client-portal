import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { checkEnv } from "./instrumentation-node";

afterEach(() => mock.restoreAll());

function start(env: Record<string, string>) {
  Object.assign(process.env, { CORE_API_URL: "http://core.test", PORTAL_API_SECRET: "s3cret" }, env);
  const exit = mock.method(process, "exit", () => undefined as never);
  const log = mock.method(console, "error", () => {});
  checkEnv();
  return { exit, log };
}

test("stops the server and says why when the env is wrong", () => {
  const { exit, log } = start({ CORE_API_URL: "" });
  assert.deepEqual(exit.mock.calls.map((c) => c.arguments), [[1]]);
  assert.match(String(log.mock.calls[0].arguments[0]), /CORE_API_URL/);
});

test("lets the server start when the env is right", () => {
  const { exit } = start({});
  assert.equal(exit.mock.callCount(), 0);
});
