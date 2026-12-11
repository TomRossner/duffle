/**
 * Seasons give each trip its own atmosphere: the colors and artwork behind its headers and covers.
 * A trip's season comes from its dates and where it goes, so July in Sydney is winter and anywhere
 * near the equator always feels like summer.
 */

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;
export type Season = (typeof SEASONS)[number];

/** Latitude inside which there's no real winter, so trips there look like summer all year. */
const TROPIC = 23.5;

/** Countries that lie (almost) entirely south of the tropics. */
const SOUTHERN = new Set(["AR", "AU", "BW", "CL", "FK", "LS", "MG", "MU", "MZ", "NA", "NZ", "PY", "SZ", "UY", "ZA", "ZW"]);

/** Countries that lie (almost) entirely within the tropics. */
const TROPICAL = new Set([
  "AW", "BB", "BO", "BR", "BS", "BZ", "CI", "CM", "CO", "CR", "CU", "CW", "DO", "EC", "ET", "FJ", "GH", "GT",
  "HN", "HT", "ID", "JM", "KE", "KH", "LA", "LK", "MV", "MY", "NG", "NI", "PA", "PE", "PF", "PH", "PR", "RW",
  "SC", "SG", "SN", "SV", "TH", "TO", "TT", "TZ", "UG", "VE", "VN", "VU", "WS",
]);

type Hemisphere = "north" | "south" | "tropics";

function hemisphereOfLatitude(lat: number): Hemisphere {
  if (Math.abs(lat) < TROPIC) return "tropics";
  return lat < 0 ? "south" : "north";
}

function hemisphereOfCountries(countries: readonly string[]): Hemisphere {
  if (countries.length === 0) return "north";
  const codes = countries.map((code) => code.toUpperCase());
  if (codes.every((code) => TROPICAL.has(code))) return "tropics";
  const south = codes.filter((code) => SOUTHERN.has(code)).length;
  return south * 2 > codes.length ? "south" : "north";
}

/** The season on a date. Without a latitude the northern hemisphere is assumed. */
export function seasonFor(date: Date, hemisphere: Hemisphere = "north"): Season {
  if (hemisphere === "tropics") return "summer";
  const month = (date.getUTCMonth() + (hemisphere === "south" ? 6 : 0)) % 12;
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "autumn";
  return "winter";
}

/** Today's season for someone living in `country` (an ISO code), or the northern one when unknown. */
export function seasonToday(country?: string | null, now: Date = new Date()): Season {
  return seasonFor(now, country ? hemisphereOfCountries([country]) : "north");
}

export function isSeason(value: unknown): value is Season {
  return typeof value === "string" && (SEASONS as readonly string[]).includes(value);
}

/**
 * A trip's season: the banner its travelers chose, or else the season at the middle of the trip,
 * where its destinations are.
 */
export function tripSeason(trip: {
  startDate: Date;
  endDate: Date;
  countries?: readonly string[];
  destinations?: readonly { lat: number }[];
  banner?: string | null;
}): Season {
  if (isSeason(trip.banner)) return trip.banner;
  const middle = new Date((trip.startDate.getTime() + trip.endDate.getTime()) / 2);
  const places = trip.destinations ?? [];
  const hemisphere =
    places.length > 0
      ? hemisphereOfLatitude(places.reduce((sum, place) => sum + place.lat, 0) / places.length)
      : hemisphereOfCountries(trip.countries ?? []);
  return seasonFor(middle, hemisphere);
}
