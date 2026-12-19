import assert from "node:assert/strict";
import { test } from "node:test";
import { wallClockNow } from "./wall-clock.ts";

test("reads the wall clock in a time zone", () => {
  const now = new Date("2027-01-05T23:30:00Z");
  assert.equal(wallClockNow("Asia/Jerusalem", now).toISOString(), "2027-01-06T01:30:00.000Z");
  assert.equal(wallClockNow("America/New_York", now).toISOString(), "2027-01-05T18:30:00.000Z");
});

test("falls back to UTC without a usable time zone", () => {
  const now = new Date("2027-01-05T23:30:00Z");
  assert.equal(wallClockNow(null, now).toISOString(), now.toISOString());
  assert.equal(wallClockNow("Not/AZone", now).toISOString(), now.toISOString());
});
