import assert from "node:assert/strict";
import { test } from "node:test";
import { cookieOptions, needsLogin } from "./session";

test("only visitors with no cookie are sent to login", () => {
  assert.equal(needsLogin("/", false, true), true);
  assert.equal(needsLogin("/welcome", false, true), true);
  assert.equal(needsLogin("/", true, true), false);
  assert.equal(needsLogin("/login", false, true), false);
  // Logging out with an expired cookie must still reach the route.
  assert.equal(needsLogin("/logout", false, true), false);
  assert.equal(needsLogin("/dev/me", false, false), false);
  assert.equal(needsLogin("/dev/me", false, true), true);
});

test("the cookie is hidden from scripts and ends with the session", () => {
  assert.deepEqual(cookieOptions("2027-01-05T10:00:00.000Z", true), {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    expires: new Date("2027-01-05T10:00:00.000Z"),
  });
  assert.equal(cookieOptions("2027-01-05T10:00:00.000Z", false).secure, false);
});
