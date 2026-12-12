import assert from "node:assert/strict";
import test from "node:test";
import { durationFromLocalTimes, localToInstant, zoneOffsetMinutes } from "./flight-duration.ts";

/** A local wall time, stored as if UTC like parseDateTime does. */
const local = (value: string) => new Date(`${value}:00Z`);

test("zoneOffsetMinutes follows daylight saving and odd offsets", () => {
  assert.equal(zoneOffsetMinutes("Europe/London", local("2026-01-15T12:00")), 0);
  assert.equal(zoneOffsetMinutes("Europe/London", local("2026-07-15T12:00")), 60);
  assert.equal(zoneOffsetMinutes("America/New_York", local("2026-07-15T12:00")), -240);
  assert.equal(zoneOffsetMinutes("Asia/Kolkata", local("2026-07-15T12:00")), 330);
  assert.ok(Number.isNaN(zoneOffsetMinutes("Not/AZone", new Date())));
});

test("localToInstant turns a local time into the real moment", () => {
  assert.equal(localToInstant(local("2026-07-15T12:00"), "Europe/London"), Date.parse("2026-07-15T11:00:00Z"));
  assert.equal(localToInstant(local("2026-01-15T12:00"), "Asia/Jerusalem"), Date.parse("2026-01-15T10:00:00Z"));
});

test("durationFromLocalTimes accounts for each airport's time zone", () => {
  // TLV 08:00 → LHR 11:30 in winter: Israel is 2 hours ahead, so 5h 30m in the air.
  assert.equal(
    durationFromLocalTimes(local("2026-01-15T08:00"), "Asia/Jerusalem", local("2026-01-15T11:30"), "Europe/London"),
    330,
  );
  // JFK 22:00 → LHR 10:00 next day in summer: 7 hours.
  assert.equal(
    durationFromLocalTimes(local("2026-07-15T22:00"), "America/New_York", local("2026-07-16T10:00"), "Europe/London"),
    420,
  );
  // Eastbound across the date line can land "earlier" than it left: SYD → LAX.
  assert.equal(
    durationFromLocalTimes(local("2026-02-10T21:30"), "Australia/Sydney", local("2026-02-10T16:00"), "America/Los_Angeles"),
    13 * 60 + 30,
  );
});

test("durationFromLocalTimes gives null when unknown or not sensible", () => {
  const depart = local("2026-01-15T08:00");
  assert.equal(durationFromLocalTimes(depart, null, local("2026-01-15T11:30"), "Europe/London"), null);
  assert.equal(durationFromLocalTimes(depart, "Asia/Jerusalem", local("2026-01-15T05:00"), "Europe/London"), null);
  assert.equal(durationFromLocalTimes(depart, "Not/AZone", local("2026-01-15T11:30"), "Europe/London"), null);
});
