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

/** The early nudges a to-do can have: this many days before its due date. */
export const EARLY_REMINDERS = [7, 14, 30] as const;

/** Reads the checked early nudges from a form, keeping only the offered ones. */
export function readEarlyReminders(values: unknown[]) {
  const allowed = new Set<number>(EARLY_REMINDERS);
  return [...new Set(values.map((value) => Number(value)).filter((days) => allowed.has(days)))].sort((a, b) => a - b);
}

export type ReminderKind = "early" | "due" | "dayOne";
export type Reminder = { date: Date; kind: ReminderKind };

const KIND_RANK: Record<ReminderKind, number> = { early: 0, due: 1, dayOne: 2 };

/**
 * Every reminder a to-do sends, oldest first: the early nudges, the due date, and a nudge on the trip's
 * first day when it is due before then. Two on the same day count once, as the later kind.
 */
export function reminderSchedule({
  startDate,
  daysBefore,
  earlyReminders,
  dayOneNudge,
}: {
  startDate: Date;
  daysBefore: number | null;
  earlyReminders: number[];
  dayOneNudge: boolean;
}): Reminder[] {
  if (daysBefore == null) return [];
  const due = taskDueDate(startDate, daysBefore);
  const all: Reminder[] = [
    ...earlyReminders.map((days) => ({ date: taskDueDate(due, days), kind: "early" as const })),
    { date: due, kind: "due" },
    ...(dayOneNudge && daysBefore > 0 ? [{ date: taskDueDate(startDate, 0), kind: "dayOne" as const }] : []),
  ];
  const byDay = new Map<string, Reminder>();
  for (const reminder of all) {
    const current = byDay.get(key(reminder.date));
    if (!current || KIND_RANK[reminder.kind] > KIND_RANK[current.kind]) byDay.set(key(reminder.date), reminder);
  }
  return [...byDay.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * The reminder to send one person now, if any. A reminder is ready from REMINDER_HOUR on its day, in
 * their time zone, until the trip is over; one whose time had passed when the to-do was added never
 * counts. When several are ready, only the latest goes out and the older ones are marked sent with it,
 * so a missed run or a late to-do sends one reminder, not a burst. `markSent` is every ready date.
 */
export function pickReminder({
  schedule,
  sent,
  tripEnd,
  createdAt,
  now,
  timeZone,
}: {
  schedule: Reminder[];
  sent: Date[];
  tripEnd: Date;
  createdAt: Date;
  now: Date;
  timeZone: string | null | undefined;
}): { reminder: Reminder; markSent: Date[] } | null {
  const local = localDateAndHour(now, timeZone);
  if (local.date > key(tripEnd)) return null;
  const created = localDateAndHour(createdAt, timeZone);
  const ready = schedule.filter((reminder) => reached(local, key(reminder.date)) && !reached(created, key(reminder.date)));
  const latest = ready.at(-1);
  if (!latest) return null;
  const sentKeys = new Set(sent.map(key));
  if (sentKeys.has(key(latest.date))) return null;
  return { reminder: latest, markSent: ready.map((reminder) => reminder.date) };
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
