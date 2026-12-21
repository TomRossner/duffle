/**
 * A small iCalendar (RFC 5545) writer for the calendar feed. Packstork keeps plan times as the place's local
 * wall-clock time, so timed events are written as "floating" times (no time zone): a calendar shows 09:00
 * as 09:00 wherever it is opened, which is what a traveler reading their day abroad expects.
 */

export type IcsEvent = {
  uid: string;
  title: string;
  /** Wall-clock start, stored as UTC like every plan time. */
  start: Date;
  end?: Date | null;
  /** Whole days: `start` and `end` are dates, and `end` is the last day (inclusive). */
  allDay?: boolean;
  location?: string | null;
  description?: string | null;
  url?: string | null;
};

/** Escapes text for a TEXT value: backslashes, semicolons, commas and newlines. */
export function escapeText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Folds a content line at 75 octets, continuing with a space, without splitting a UTF-8 character. */
export function foldLine(line: string) {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    // Continuation lines start with a space, which counts toward their 75.
    const limit = parts.length === 0 ? 75 : 74;
    if (size + bytes > limit) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += char;
    size += bytes;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

const pad = (value: number) => String(value).padStart(2, "0");

/** "20270105" from a date's UTC day. */
export function icsDate(date: Date) {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`;
}

/** "20270105T090000", a floating local time. */
export function icsLocalTime(date: Date) {
  return `${icsDate(date)}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00`;
}

/** "20270105T090000Z", a real instant (DTSTAMP). */
export function icsUtcTime(date: Date) {
  return `${icsLocalTime(date)}Z`;
}

const DAY_MS = 86_400_000;

export function buildCalendar({ name, events, now = new Date() }: { name: string; events: IcsEvent[]; now?: Date }) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Packstork//Trip calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(name)}`,
    // Calendar apps that honour it check back about every hour.
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];
  for (const event of events) {
    lines.push("BEGIN:VEVENT", `UID:${event.uid}`, `DTSTAMP:${icsUtcTime(now)}`);
    if (event.allDay) {
      const last = event.end ?? event.start;
      lines.push(
        `DTSTART;VALUE=DATE:${icsDate(event.start)}`,
        // DTEND is exclusive for dates: the day after the last one.
        `DTEND;VALUE=DATE:${icsDate(new Date(Math.max(last.getTime(), event.start.getTime()) + DAY_MS))}`,
      );
    } else {
      lines.push(`DTSTART:${icsLocalTime(event.start)}`);
      if (event.end && event.end.getTime() > event.start.getTime()) lines.push(`DTEND:${icsLocalTime(event.end)}`);
    }
    lines.push(`SUMMARY:${escapeText(event.title)}`);
    if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`);
    if (event.description) lines.push(`DESCRIPTION:${escapeText(event.description)}`);
    if (event.url) lines.push(`URL:${event.url}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
