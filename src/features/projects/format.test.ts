import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate, formatMoney, paymentLabel } from "./format";

test("formatDate handles dates, times and junk", () => {
  assert.equal(formatDate("2026-12-06"), "6 Dec 2026");
  assert.equal(formatDate("2026-12-06T23:30:00Z"), "6 Dec 2026");
  assert.equal(formatDate(null), "");
  assert.equal(formatDate("nope"), "");
});

test("formatMoney uses cents and survives a bad currency", () => {
  assert.equal(formatMoney(150000, "USD"), "$1,500.00");
  assert.equal(formatMoney(1050, "xx"), "10.50 xx");
});

test("paymentLabel", () => {
  assert.equal(paymentLabel({ paymentStatus: "paid", paidOn: "2026-12-01" }), "Paid on 1 Dec 2026");
  assert.equal(paymentLabel({ paymentStatus: "invoiced", paidOn: null }), "Invoiced");
  assert.equal(paymentLabel({ paymentStatus: "unpaid", paidOn: null }), "Not due yet");
});

test("safePaymentUrl only allows web addresses", async () => {
  const { safePaymentUrl } = await import("./format");
  assert.equal(safePaymentUrl("https://pay.example.com/x"), "https://pay.example.com/x");
  assert.equal(safePaymentUrl("javascript:alert(1)"), null);
  assert.equal(safePaymentUrl("not a url"), null);
  assert.equal(safePaymentUrl(null), null);
});
