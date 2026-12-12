/**
 * Flying time for flights typed in by hand. Their times are each airport's local time (stored as if
 * UTC, see parseDateTime), so the airports' time zones are needed to know how long the flight is.
 */

/** Minutes the zone is ahead of UTC at that moment, e.g. 120 for Jerusalem in summer. NaN if unknown. */
export function zoneOffsetMinutes(timeZone: string, at: Date) {
  try {
    const name = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
      .formatToParts(at)
      .find((part) => part.type === "timeZoneName")?.value;
    if (name === "GMT") return 0;
    const match = name ? /^GMT([+-])(\d{2}):(\d{2})$/.exec(name) : null;
    if (!match) return NaN;
    return (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]));
  } catch {
    return NaN;
  }
}

/** The real moment of a local wall time (stored as if UTC) in a zone, daylight saving included. */
export function localToInstant(local: Date, timeZone: string) {
  const wall = local.getTime();
  // The offset depends on the moment itself, so guess with the wall time and check once more.
  const guess = wall - zoneOffsetMinutes(timeZone, local) * 60_000;
  return wall - zoneOffsetMinutes(timeZone, new Date(guess)) * 60_000;
}

/** Minutes in the air between two local times. Null when a zone is unknown or the result is not sensible. */
export function durationFromLocalTimes(departAt: Date, fromZone: string | null, arriveAt: Date, toZone: string | null) {
  if (!fromZone || !toZone) return null;
  const minutes = (localToInstant(arriveAt, toZone) - localToInstant(departAt, fromZone)) / 60_000;
  return Number.isFinite(minutes) && minutes > 0 && minutes < 30 * 60 ? Math.round(minutes) : null;
}

/** The IANA time zone at a point, like "Europe/London". Null when it can't be found. */
export async function timeZoneAt(point: { lat: number; lng: number } | null | undefined) {
  if (!point) return null;
  const params = new URLSearchParams({
    latitude: String(point.lat),
    longitude: String(point.lng),
    timezone: "auto",
    forecast_days: "1",
  });
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const { timezone } = (await response.json()) as { timezone?: string };
    return timezone && Number.isFinite(zoneOffsetMinutes(timezone, new Date())) ? timezone : null;
  } catch {
    return null;
  }
}
