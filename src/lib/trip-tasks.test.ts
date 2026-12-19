import assert from "node:assert/strict";
import test from "node:test";
import {
  daysBetween,
  isValidTimeZone,
  localDateAndHour,
  readDaysBefore,
  pickReminder,
  readEarlyReminders,
  reminderSchedule,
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

const iso = (reminders: { date: Date; kind: string }[]) => reminders.map((r) => `${r.date.toISOString().slice(0, 10)} ${r.kind}`);

test("readEarlyReminders keeps only the offered offsets", () => {
  assert.deepEqual(readEarlyReminders(["30", "7", "7", "5", "x"]), [7, 30]);
  assert.deepEqual(readEarlyReminders([]), []);
});

test("reminderSchedule lists early nudges, the due date and the day-one nudge", () => {
  const startDate = day("2027-03-13");
  assert.deepEqual(iso(reminderSchedule({ startDate, daysBefore: 1, earlyReminders: [7, 30], dayOneNudge: true })), [
    "2027-02-10 early",
    "2027-03-05 early",
    "2027-03-12 due",
    "2027-03-13 dayOne",
  ]);
  // Due on day one: no separate nudge. No due date: nothing.
  assert.deepEqual(iso(reminderSchedule({ startDate, daysBefore: 0, earlyReminders: [], dayOneNudge: true })), ["2027-03-13 due"]);
  assert.deepEqual(reminderSchedule({ startDate, daysBefore: null, earlyReminders: [7], dayOneNudge: true }), []);
  assert.deepEqual(iso(reminderSchedule({ startDate, daysBefore: 3, earlyReminders: [], dayOneNudge: false })), ["2027-03-10 due"]);
});

const schedule = reminderSchedule({ startDate: day("2027-01-05"), daysBefore: 1, earlyReminders: [7], dayOneNudge: true });
const base = { schedule, tripEnd: day("2027-01-11"), createdAt: new Date("2026-12-01T10:00:00Z"), timeZone: "UTC" };

test("pickReminder sends each reminder from 9:00 on its day, once", () => {
  assert.equal(pickReminder({ ...base, sent: [], now: new Date("2026-12-28T08:59:00Z") }), null);
  const early = pickReminder({ ...base, sent: [], now: new Date("2026-12-28T09:00:00Z") });
  assert.equal(early?.reminder.kind, "early");
  assert.equal(pickReminder({ ...base, sent: early!.markSent, now: new Date("2026-12-29T12:00:00Z") }), null);
  const due = pickReminder({ ...base, sent: early!.markSent, now: new Date("2027-01-04T09:30:00Z") });
  assert.equal(due?.reminder.kind, "due");
  const dayOne = pickReminder({ ...base, sent: due!.markSent, now: new Date("2027-01-05T10:00:00Z") });
  assert.equal(dayOne?.reminder.kind, "dayOne");
  assert.equal(pickReminder({ ...base, sent: dayOne!.markSent, now: new Date("2027-01-06T10:00:00Z") }), null);
});

test("pickReminder follows the person's time zone", () => {
  // 09:00 in Jerusalem is 07:00 UTC.
  assert.equal(pickReminder({ ...base, sent: [], timeZone: "Asia/Jerusalem", now: new Date("2026-12-28T06:59:00Z") }), null);
  assert.equal(pickReminder({ ...base, sent: [], timeZone: "Asia/Jerusalem", now: new Date("2026-12-28T07:00:00Z") })?.reminder.kind, "early");
});

test("pickReminder catches up with only the latest missed reminder", () => {
  const caughtUp = pickReminder({ ...base, sent: [], now: new Date("2027-01-04T12:00:00Z") });
  assert.equal(caughtUp?.reminder.kind, "due");
  assert.deepEqual(caughtUp?.markSent.map((date) => date.toISOString().slice(0, 10)), ["2026-12-28", "2027-01-04"]);
});

test("pickReminder skips reminders whose time passed before the to-do was added", () => {
  const late = { ...base, createdAt: new Date("2027-01-01T10:00:00Z") };
  assert.equal(pickReminder({ ...late, sent: [], now: new Date("2027-01-02T12:00:00Z") }), null);
  assert.equal(pickReminder({ ...late, sent: [], now: new Date("2027-01-04T09:00:00Z") })?.reminder.kind, "due");
});

test("pickReminder stops after the trip and starts over when the trip moves", () => {
  assert.equal(pickReminder({ ...base, sent: [], now: new Date("2027-01-12T12:00:00Z") }), null);
  const sentBefore = [day("2026-12-28"), day("2027-01-04")];
  const moved = reminderSchedule({ startDate: day("2027-01-13"), daysBefore: 1, earlyReminders: [7], dayOneNudge: true });
  assert.equal(pickReminder({ ...base, schedule: moved, tripEnd: day("2027-01-19"), sent: sentBefore, now: new Date("2027-01-05T12:00:00Z") })?.reminder.kind, "early");
});

test("taskStatus groups by how close the due day is", () => {
  assert.equal(taskStatus(day("2027-01-02"), true, "2027-01-05"), "done");
  assert.equal(taskStatus(null, false, "2027-01-05"), "none");
  assert.equal(taskStatus(day("2027-01-02"), false, "2027-01-05"), "overdue");
  assert.equal(taskStatus(day("2027-01-05"), false, "2027-01-05"), "today");
  assert.equal(taskStatus(day("2027-01-12"), false, "2027-01-05"), "soon");
  assert.equal(taskStatus(day("2027-01-13"), false, "2027-01-05"), "later");
});
