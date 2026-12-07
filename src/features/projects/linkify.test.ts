import assert from "node:assert/strict";
import { test } from "node:test";
import { splitLinks } from "./linkify";

test("plain text stays one piece", () => {
  assert.deepEqual(splitLinks("Hello there"), [{ text: "Hello there" }]);
});

test("links are split out and trailing punctuation stays outside", () => {
  assert.deepEqual(splitLinks("See https://ivoro.dev/a?b=1, then reply."), [
    { text: "See " },
    { text: "https://ivoro.dev/a?b=1", href: "https://ivoro.dev/a?b=1" },
    { text: ", then reply." },
  ]);
  assert.deepEqual(splitLinks("(http://x.com/y)"), [
    { text: "(" },
    { text: "http://x.com/y", href: "http://x.com/y" },
    { text: ")" },
  ]);
});

test("only http and https become links", () => {
  assert.deepEqual(splitLinks("javascript:alert(1) and ftp://x.com"), [{ text: "javascript:alert(1) and ftp://x.com" }]);
});

test("empty text gives no pieces", () => {
  assert.deepEqual(splitLinks(""), []);
});
