import assert from "node:assert/strict";
import { test } from "node:test";
import { readEnv } from "./env";

const good = { CORE_API_URL: "http://localhost:3000", PORTAL_API_SECRET: "s3cret" };

test("reads the Core URL and the secret", () => {
  assert.deepEqual(readEnv(good), { coreUrl: "http://localhost:3000", apiSecret: "s3cret" });
});

test("drops a trailing slash from the Core URL", () => {
  assert.equal(readEnv({ ...good, CORE_API_URL: "https://core.ivoro.dev/" }).coreUrl, "https://core.ivoro.dev");
});

test("names every missing variable at once", () => {
  assert.throws(() => readEnv({ CORE_API_URL: "  " }), /CORE_API_URL[^]*PORTAL_API_SECRET/);
});

test("refuses a Core URL that is not http or https", () => {
  assert.throws(() => readEnv({ ...good, CORE_API_URL: "localhost:3000" }), /CORE_API_URL/);
  assert.throws(() => readEnv({ ...good, CORE_API_URL: "not a url" }), /CORE_API_URL/);
});

test("never puts the secret in an error", () => {
  assert.throws(
    () => readEnv({ CORE_API_URL: "nope", PORTAL_API_SECRET: "s3cret" }),
    (e: Error) => !e.message.includes("s3cret"),
  );
});
