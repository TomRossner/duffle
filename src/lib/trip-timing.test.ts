import assert from "node:assert/strict";
import test from "node:test";
import { tripTiming } from "./trip-timing.ts";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

test("tripTiming counts down, counts days during, and counts since", () => {
  const start = day("2026-12-20");
  const end = day("2026-12-27");
  assert.deepEqual(tripTiming(start, end, new Date("2026-11-27T22:00:00Z")), { state: "upcoming", daysUntil: 23 });
  assert.deepEqual(tripTiming(start, end, new Date("2026-12-19T23:59:00Z")), { state: "upcoming", daysUntil: 1 });
  assert.deepEqual(tripTiming(start, end, new Date("2026-12-20T08:00:00Z")), { state: "now", day: 1, totalDays: 8 });
  assert.deepEqual(tripTiming(start, end, new Date("2026-12-27T20:00:00Z")), { state: "now", day: 8, totalDays: 8 });
  assert.deepEqual(tripTiming(start, end, new Date("2026-12-30T10:00:00Z")), { state: "past", daysSince: 3 });
});
