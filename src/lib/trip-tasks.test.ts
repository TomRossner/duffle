import assert from "node:assert/strict";
import test from "node:test";
import {
  daysBetween,
  isValidTimeZone,
  localDateAndHour,
  readDaysBefore,
  reminderDue,
  taskDueDate,
  taskStatus,
} from "./trip-tasks.ts";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

test("readDaysBefore accepts none and whole days up to 90", () => {
  assert.equal(readDaysBefore(""), null);
  assert.equal(readDaysBefore("none"), null);
  assert.equal(readDaysBefore("0"), 0);
  assert.equal(readDaysBefore("3"), 3);
  assert.equal(readDaysBefore("90"), 90);
  assert.equal(readDaysBefore("91"), undefined);
  assert.equal(readDaysBefore("-1"), undefined);
  assert.equal(readDaysBefore("2.5"), undefined);
});

test("taskDueDate counts back calendar days across months", () => {
  assert.equal(taskDueDate(day("2027-01-05"), 0).toISOString(), "2027-01-05T00:00:00.000Z");
  assert.equal(taskDueDate(day("2027-01-05"), 7).toISOString(), "2026-12-29T00:00:00.000Z");
});

test("localDateAndHour follows the time zone and falls back to UTC", () => {
  const at = new Date("2027-01-01T23:30:00Z");
  assert.deepEqual(localDateAndHour(at, "UTC"), { date: "2027-01-01", hour: 23 });
  assert.deepEqual(localDateAndHour(at, "Asia/Jerusalem"), { date: "2027-01-02", hour: 1 });
  assert.deepEqual(localDateAndHour(at, "America/New_York"), { date: "2027-01-01", hour: 18 });
  assert.deepEqual(localDateAndHour(at, "Not/AZone"), { date: "2027-01-01", hour: 23 });
  assert.equal(isValidTimeZone("Europe/Berlin"), true);
  assert.equal(isValidTimeZone("Nope"), false);
});

test("daysBetween counts whole days to a stored date", () => {
  assert.equal(daysBetween("2027-01-02", day("2027-01-05")), 3);
  assert.equal(daysBetween("2027-01-05", day("2027-01-05")), 0);
  assert.equal(daysBetween("2027-01-06", day("2027-01-05")), -1);
});

test("reminderDue fires from 9:00 local on the due day until the trip ends", () => {
  const base = { due: day("2027-01-02"), tripEnd: day("2027-01-11"), createdAt: new Date("2026-12-01T10:00:00Z") };
  // 08:59 in Jerusalem (UTC+2) on the due day: not yet.
  assert.equal(reminderDue({ ...base, now: new Date("2027-01-02T06:59:00Z"), timeZone: "Asia/Jerusalem" }), false);
  // 09:00 in Jerusalem.
  assert.equal(reminderDue({ ...base, now: new Date("2027-01-02T07:00:00Z"), timeZone: "Asia/Jerusalem" }), true);
  // A missed run catches up later.
  assert.equal(reminderDue({ ...base, now: new Date("2027-01-04T12:00:00Z"), timeZone: null }), true);
  // Not after the trip is over.
  assert.equal(reminderDue({ ...base, now: new Date("2027-01-12T12:00:00Z"), timeZone: null }), false);
});

test("reminderDue skips a to-do added after its reminder time", () => {
  const base = { due: day("2027-01-02"), tripEnd: day("2027-01-11"), now: new Date("2027-01-03T12:00:00Z"), timeZone: "UTC" };
  assert.equal(reminderDue({ ...base, createdAt: new Date("2027-01-02T10:00:00Z") }), false);
  assert.equal(reminderDue({ ...base, createdAt: new Date("2027-01-02T08:00:00Z") }), true);
});

test("taskStatus groups by how close the due day is", () => {
  assert.equal(taskStatus(day("2027-01-02"), true, "2027-01-05"), "done");
  assert.equal(taskStatus(null, false, "2027-01-05"), "none");
  assert.equal(taskStatus(day("2027-01-02"), false, "2027-01-05"), "overdue");
  assert.equal(taskStatus(day("2027-01-05"), false, "2027-01-05"), "today");
  assert.equal(taskStatus(day("2027-01-12"), false, "2027-01-05"), "soon");
  assert.equal(taskStatus(day("2027-01-13"), false, "2027-01-05"), "later");
});
