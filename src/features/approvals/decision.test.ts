import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDecision } from "./decision";

const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

test("approve needs no note", () => {
  assert.deepEqual(parseDecision(form({ decision: "approved" })), { ok: true, input: { decision: "approved", note: "" } });
});
test("changes need a note", () => {
  assert.equal(parseDecision(form({ decision: "changes_requested", note: "   " })).ok, false);
  const r = parseDecision(form({ decision: "changes_requested", note: " Bigger logo " }));
  assert.deepEqual(r, { ok: true, input: { decision: "changes_requested", note: "Bigger logo" } });
});
test("unknown decision and long note are refused", () => {
  assert.equal(parseDecision(form({ decision: "maybe" })).ok, false);
  assert.equal(parseDecision(form({ decision: "approved", note: "x".repeat(2001) })).ok, false);
});
