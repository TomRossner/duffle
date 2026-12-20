/**
 * Nonstop flights between two airports on one day, from AeroDataBox's airport departures (airlines'
 * published schedules, about a year ahead). Lets the planner name flights that run, not guess them.
 */

const HOST = "aerodatabox.p.rapidapi.com";
const DAY_MS = 24 * 60 * 60 * 1000;

export type ScheduledFlight = {
  flightNumber: string;
  airline: string;
  /** Local wall-clock times, "2027-03-13T06:15". */
  departs: string;
  arrives: string | null;
};

type Movement = {
  departure?: { scheduledTime?: { local?: string } };
  arrival?: { airport?: { iata?: string }; scheduledTime?: { local?: string } };
  number?: string;
  airline?: { name?: string };
  codeshareStatus?: string;
  isCargo?: boolean;
};

export const flightScheduleConfigured = () => Boolean(process.env.AERODATABOX_API_KEY?.trim());

const wallClock = (local: string | undefined) => (local ? local.slice(0, 16).replace(" ", "T") : null);

/** One half of the day (the API allows 12 hours a call). Cached for a day: schedules this far out rarely move. */
async function departures(from: string, start: string, end: string): Promise<Movement[] | null> {
  const url =
    `https://${HOST}/flights/airports/iata/${from}/${start}/${end}` +
    "?direction=Departure&withLeg=true&withCancelled=false&withCodeshared=false&withCargo=false&withPrivate=false";
  try {
    const response = await fetch(url, {
      headers: { "X-RapidAPI-Key": process.env.AERODATABOX_API_KEY!.trim(), "X-RapidAPI-Host": HOST },
      next: { revalidate: DAY_MS / 1000 },
      signal: AbortSignal.timeout(12_000),
    });
    if (response.status === 204) return [];
    if (!response.ok) {
      console.error(`[aerodatabox] departures ${response.status}`);
      return null;
    }
    const data = (await response.json()) as { departures?: Movement[] };
    return data.departures ?? [];
  } catch (error) {
    console.error("[aerodatabox] departures failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

/** The nonstops from one airport to another on a local date ("2027-03-13"), earliest first. Null when the lookup failed. */
export async function nonstopFlights(from: string, to: string, date: string): Promise<ScheduledFlight[] | null> {
  const origin = from.trim().toUpperCase();
  const destination = to.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const halves = await Promise.all([departures(origin, `${date}T00:00`, `${date}T11:59`), departures(origin, `${date}T12:00`, `${date}T23:59`)]);
  if (halves.some((half) => half === null)) return null;
  const seen = new Set<string>();
  const flights: ScheduledFlight[] = [];
  for (const movement of halves.flat() as Movement[]) {
    if (movement.isCargo || movement.arrival?.airport?.iata?.toUpperCase() !== destination) continue;
    const departs = wallClock(movement.departure?.scheduledTime?.local);
    const flightNumber = movement.number?.replace(/\s+/g, "") ?? "";
    if (!departs || !flightNumber || seen.has(flightNumber)) continue;
    seen.add(flightNumber);
    flights.push({ flightNumber, airline: movement.airline?.name ?? "", departs, arrives: wallClock(movement.arrival?.scheduledTime?.local) });
  }
  return flights.sort((a, b) => a.departs.localeCompare(b.departs));
}
