/** Where a trip stands relative to today: still ahead, happening, or over. */
export type TripTiming =
  | { state: "upcoming"; daysUntil: number }
  | { state: "now"; day: number; totalDays: number }
  | { state: "past"; daysSince: number };

const DAY = 86_400_000;

/** Midnight UTC of a date, as trip dates are stored. */
function utcDay(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function tripTiming(startDate: Date, endDate: Date, now: Date = new Date()): TripTiming {
  const today = utcDay(now);
  const start = utcDay(startDate);
  const end = utcDay(endDate);
  if (today < start) return { state: "upcoming", daysUntil: Math.round((start - today) / DAY) };
  if (today > end) return { state: "past", daysSince: Math.round((today - end) / DAY) };
  return { state: "now", day: Math.round((today - start) / DAY) + 1, totalDays: Math.round((end - start) / DAY) + 1 };
}
