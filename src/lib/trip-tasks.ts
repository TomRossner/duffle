/**
 * Due dates and reminder timing for trip to-dos. Kept free of imports so the tests can run it directly.
 *
 * A to-do is due a number of days before the trip starts. Trip dates are calendar days (stored as UTC
 * midnight), so a due date is a calendar day too. The reminder goes out at REMINDER_HOUR on that day in
 * the person's own time zone (UTC until their browser has told us theirs).
 */

export const MAX_DAYS_BEFORE = 90;
export const REMINDER_HOUR = 9;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The choices offered in the form; any whole number from 0 to MAX_DAYS_BEFORE is accepted. */
export const DAYS_BEFORE_PRESETS = [0, 1, 2, 3, 5, 7, 14, 21, 30, 60] as const;

const key = (date: Date) => date.toISOString().slice(0, 10);

/** Reads "", "none" or a whole number from 0 to MAX_DAYS_BEFORE. Undefined means it is not valid. */
export function readDaysBefore(value: unknown): number | null | undefined {
  const text = String(value ?? "").trim();
  if (text === "" || text === "none") return null;
  if (!/^\d{1,3}$/.test(text)) return undefined;
  const days = Number(text);
  return days <= MAX_DAYS_BEFORE ? days : undefined;
}

/** The calendar day a to-do is due: `daysBefore` days before the trip's first day. */
export function taskDueDate(startDate: Date, daysBefore: number) {
  return new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate() - daysBefore));
}

export function isValidTimeZone(timeZone: unknown): timeZone is string {
  if (typeof timeZone !== "string" || timeZone.length === 0 || timeZone.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** The calendar day ("2027-01-02") and hour (0-23) at `at` in a time zone. */
export function localDateAndHour(at: Date, timeZone: string | null | undefined) {
  const zone = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "00";
  return { date: `${part("year")}-${part("month")}-${part("day")}`, hour: Number(part("hour")) };
}

/** Whole days from a local calendar day ("2027-01-02") to a stored calendar date. */
export function daysBetween(fromKey: string, to: Date) {
  return Math.round((new Date(`${key(to)}T00:00:00Z`).getTime() - new Date(`${fromKey}T00:00:00Z`).getTime()) / DAY_MS);
}

function reached(local: { date: string; hour: number }, dueKey: string) {
  return local.date > dueKey || (local.date === dueKey && local.hour >= REMINDER_HOUR);
}

/**
 * Whether a reminder should go out now. It goes out from REMINDER_HOUR on the due day until the trip is
 * over, so a missed run catches up. A to-do added after its reminder time never sends one: whoever added
 * it already sees it is due.
 */
export function reminderDue({
  due,
  tripEnd,
  createdAt,
  now,
  timeZone,
}: {
  due: Date;
  tripEnd: Date;
  createdAt: Date;
  now: Date;
  timeZone: string | null | undefined;
}) {
  const dueKey = key(due);
  const local = localDateAndHour(now, timeZone);
  if (!reached(local, dueKey)) return false;
  if (local.date > key(tripEnd)) return false;
  return !reached(localDateAndHour(createdAt, timeZone), dueKey);
}

export type TaskStatus = "done" | "overdue" | "today" | "soon" | "later" | "none";

/** How a to-do looks to someone: done, past its due day, due today, due within a week, later, or no date. */
export function taskStatus(due: Date | null, done: boolean, todayKey: string): TaskStatus {
  if (done) return "done";
  if (!due) return "none";
  const days = daysBetween(todayKey, due);
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= 7) return "soon";
  return "later";
}
