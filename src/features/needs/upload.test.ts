import assert from "node:assert/strict";
import { test } from "node:test";
import { checkFile, formatBytes, MAX_FILE_BYTES } from "./upload";

test("empty and nameless files are refused", () => {
  assert.ok(checkFile({ name: "a.png", size: 0 }));
  assert.ok(checkFile({ name: "", size: 10 }));
});
test("25 MB passes, one byte more does not", () => {
  assert.equal(checkFile({ name: "a.zip", size: MAX_FILE_BYTES }), null);
  assert.match(checkFile({ name: "a.zip", size: MAX_FILE_BYTES + 1 })!, /25 MB/);
});
test("sizes read plainly", () => {
  assert.equal(formatBytes(500), "500 B");
  assert.equal(formatBytes(2048), "2 KB");
  assert.equal(formatBytes(5 * 1024 * 1024), "5.0 MB");
});
