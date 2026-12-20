import { COUNTRY_CODES } from "@/lib/account-details";
import { countryAt } from "@/lib/places";
import { prisma } from "@/lib/prisma";

const known = new Set<string>(COUNTRY_CODES);

/** The countries of some places, by where they are on the map, each once and in order. */
export async function placeCountries(points: { lat: number; lng: number }[]) {
  const codes = await Promise.all(points.map((point) => countryAt(point.lat, point.lng)));
  return [...new Set(codes.filter((code): code is string => code != null && known.has(code)))];
}

/**
 * Adds the countries of some places to a trip's countries, keeping the ones it has. Returns the trip's
 * countries afterwards. Countries are only ever added here, so one a traveler removed stays removed
 * until a place in it is added or moved.
 */
export async function addTripCountries(tripId: string, current: string[], points: { lat: number; lng: number }[]) {
  const found = await placeCountries(points);
  const next = [...new Set([...current, ...found])];
  if (next.length === current.length) return current;
  await prisma.trip.update({ where: { id: tripId }, data: { countries: next } });
  return next;
}
