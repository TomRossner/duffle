/**
 * Plan times are stored as the place's wall-clock time in UTC fields. This gives "now" the same way: the
 * clock on the wall in a time zone, as a Date whose UTC fields read that time. Without a known time zone it
 * falls back to the server's UTC clock.
 */
export function wallClockNow(timeZone: string | null | undefined, now: Date = new Date()) {
  if (!timeZone) return now;
  try {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
        .formatToParts(now)
        .map((part) => [part.type, part.value]),
    );
    return new Date(
      Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour) % 24, Number(parts.minute)),
    );
  } catch {
    return now;
  }
}
