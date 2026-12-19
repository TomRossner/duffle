import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCalendar, escapeText, foldLine } from "./ics.ts";

test("escapes commas, semicolons, backslashes and newlines", () => {
  assert.equal(escapeText("a,b;c\\d\ne"), "a\\,b\\;c\\\\d\\ne");
});

test("folds long lines at 75 octets without splitting characters", () => {
  const line = `SUMMARY:${"ש".repeat(60)}`;
  const folded = foldLine(line);
  for (const part of folded.split("\r\n")) assert.ok(new TextEncoder().encode(part).length <= 75);
  assert.equal(folded.replace(/\r\n /g, ""), line);
});

test("writes floating times and exclusive all-day ends", () => {
  const ics = buildCalendar({
    name: "Trips",
    now: new Date("2026-12-01T10:00:00Z"),
    events: [
      { uid: "a@duffle", title: "Train", start: new Date("2027-01-05T09:00:00Z"), end: new Date("2027-01-05T11:50:00Z") },
      { uid: "b@duffle", title: "Lisbon", start: new Date("2027-01-05T00:00:00Z"), end: new Date("2027-01-11T00:00:00Z"), allDay: true },
    ],
  });
  assert.match(ics, /DTSTART:20270105T090000\r\nDTEND:20270105T115000\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270105\r\nDTEND;VALUE=DATE:20270112\r\n/);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
});
