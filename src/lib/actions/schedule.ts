"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import { SCHEDULE_KINDS, TRANSPORT_MODES, type TransportMode } from "@/lib/constants";
import { transportName } from "@/lib/transport";
import { asDateOnly, parseDate, parseDateTime } from "@/lib/dates";
import { createSimplePlannedExpense, deleteExpenseById } from "@/lib/expenses";
import {
  airportCodeOf,
  fetchFlights,
  journeyRoute,
  MAX_SEATS,
  normalizeFlightNumber,
  normalizeSeats,
} from "@/lib/flight-lookup";
import { durationFromLocalTimes, timeZoneAt } from "@/lib/flight-duration";
import { takeRateLimit } from "@/lib/rate-limit";
import { geocodeAddress } from "@/lib/places";
import { prisma } from "@/lib/prisma";
import { notifyTrip } from "@/lib/notify";
import { planSeries, readScheduleWhen, repeatTimes } from "@/lib/schedule-when";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";

async function optionalCost(
  tripId: string,
  userId: string,
  title: string,
  category: "FLIGHT" | "STAY" | "TRAIN" | "TRANSPORT",
  date: Date,
  formData: FormData,
  notes: string | null,
) {
  const amountRaw = String(formData.get("amount") ?? "").trim();
  if (!amountRaw) return { expenseId: undefined as string | undefined };
  const members = await acceptedMembers(tripId);
  const manualRaw = String(formData.get("manualRate") ?? "").trim();
  const created = await createSimplePlannedExpense({
    tripId,
    title,
    category,
    amount: Number(amountRaw),
    currency: String(formData.get("currency") ?? "").toUpperCase(),
    date: asDateOnly(date),
    paidById: userId,
    memberIds: members.map((member) => member.userId),
    manualRate: manualRaw ? Number(manualRaw) : null,
    notes,
  });
  if ("error" in created) return created;
  return { expenseId: created.expense.id };
}

/** One leg's fields, read from the form or from one entry of its `legs` list. */
function readLeg(get: (key: string) => unknown) {
  const text = (key: string) => String(get(key) ?? "").trim();
  const airline = text("airline");
  const flightNumber = text("flightNumber");
  const fromAirport = airportCodeOf(text("fromAirport"));
  const toAirport = airportCodeOf(text("toAirport"));
  const fromTerminal = text("fromTerminal").slice(0, 20) || null;
  const toTerminal = text("toTerminal").slice(0, 20) || null;
  const departAt = parseDateTime(text("departAt").slice(0, 16));
  const arriveAt = parseDateTime(text("arriveAt").slice(0, 16));
  // The lookup's flying time; the form clears it when the times are edited by hand, and saving then
  // works it out from the airports' time zones instead.
  const duration = Math.round(Number(text("durationMinutes")));
  const durationMinutes = text("durationMinutes") && duration > 0 && duration < 30 * 60 ? duration : null;

  if (!airline || !flightNumber || !fromAirport || !toAirport) {
    return { error: "legRequired" as const };
  }
  if (!departAt || !arriveAt) return { error: "legTimes" as const };
  // Times are each airport's local time, so an eastbound arrival can read earlier than the departure,
  // but never by more than the time zones apart (about a day).
  if (arriveAt.getTime() < departAt.getTime() - 26 * 60 * 60 * 1000) {
    return { error: "arriveAfter" as const };
  }
  return {
    leg: { airline, flightNumber, fromAirport, toAirport, fromTerminal, toTerminal, departAt, arriveAt, durationMinutes },
  };
}

type FlightLeg = Extract<ReturnType<typeof readLeg>, { leg: unknown }>["leg"];

/** The legs to save: the `legs` list when the form adds all of a flight number's legs, otherwise one. */
function readFlightInput(formData: FormData, t: Translator<"schedule">) {
  const confirmation = String(formData.get("confirmation") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const seatInput = normalizeSeats(String(formData.get("seats") ?? ""));
  if ("error" in seatInput) return { error: t(`errors.${seatInput.error}`, { max: MAX_SEATS }) };
  const { seats } = seatInput;
  const legsRaw = String(formData.get("legs") ?? "").trim();
  let entries: ((key: string) => unknown)[] = [(key) => formData.get(key)];
  if (legsRaw) {
    let list: unknown;
    try {
      list = JSON.parse(legsRaw);
    } catch {
      return { error: t("errors.legsUnreadable") };
    }
    if (!Array.isArray(list) || list.length === 0 || list.length > 6) {
      return { error: t("errors.legsUnreadable") };
    }
    entries = list.map((entry) => (key: string) => (entry && typeof entry === "object" ? (entry as Record<string, unknown>)[key] : ""));
  }
  const legs: FlightLeg[] = [];
  for (const entry of entries) {
    const read = readLeg(entry);
    if (!read.leg) return { error: t(`errors.${read.error}`) };
    legs.push(read.leg);
  }
  return { legs, confirmation, seats, notes };
}

/** "QF 1" or "QF 1 (SYD → SIN → LHR)" for notifications. */
function flightsTitle(legs: FlightLeg[]) {
  const name = `${legs[0].airline} ${legs[0].flightNumber}`;
  return legs.length > 1 ? `${name} (${journeyRoute(legs)})` : name;
}

async function travelerIds(tripId: string, formData: FormData) {
  const members = await acceptedMembers(tripId);
  const memberIds = new Set(members.map((member) => member.userId));
  return formData
    .getAll("traveler")
    .map(String)
    .filter((id) => memberIds.has(id));
}

export async function createFlight(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("schedule");
  const { user } = await requireTrip(tripId);
  const parsed = readFlightInput(formData, t);
  if ("error" in parsed) return parsed;
  const travelers = await travelerIds(tripId, formData);
  if (travelers.length === 0) return { error: t("errors.chooseTraveler") };
  const { legs, confirmation, seats, notes } = parsed;

  const airports = [...new Set(legs.flatMap((leg) => [leg.fromAirport, leg.toAirport]))];
  const points = new Map(
    await Promise.all(airports.map(async (code) => [code, await geocodeAddress(`${code} airport`)] as const)),
  );
  const zones = new Map(
    await Promise.all(airports.map(async (code) => [code, await timeZoneAt(points.get(code))] as const)),
  );

  // One price covers the whole booking, so it goes on the first leg.
  const cost = await optionalCost(tripId, user.id, flightsTitle(legs), "FLIGHT", legs[0].departAt, formData, notes);
  if ("error" in cost) return cost;

  await prisma.$transaction(
    legs.map((leg, index) =>
      prisma.flight.create({
        data: {
          tripId,
          ...leg,
          durationMinutes:
            leg.durationMinutes ??
            durationFromLocalTimes(leg.departAt, zones.get(leg.fromAirport) ?? null, leg.arriveAt, zones.get(leg.toAirport) ?? null),
          fromLat: points.get(leg.fromAirport)?.lat,
          fromLng: points.get(leg.fromAirport)?.lng,
          toLat: points.get(leg.toAirport)?.lat,
          toLng: points.get(leg.toAirport)?.lng,
          confirmation,
          // Seats differ from leg to leg, so they are only kept when one flight is added.
          seats: legs.length === 1 ? seats : null,
          notes,
          expenseId: index === 0 ? cost.expenseId : undefined,
          travelers: { create: travelers.map((userId) => ({ userId })) },
        },
      }),
    ),
  );

  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "FLIGHT",
    message: legs.length > 1 ? "flightsAdded" : "flightAdded",
    values: { name: user.name ?? "", item: flightsTitle(legs) },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

export async function updateFlight(tripId: string, flightId: string, _: unknown, formData: FormData) {
  const t = await getT("schedule");
  const { user } = await requireTrip(tripId);
  const flight = await prisma.flight.findFirst({ where: { id: flightId, tripId } });
  if (!flight) return { error: t("errors.flightNotFound") };
  const parsed = readFlightInput(formData, t);
  if ("error" in parsed) return parsed;
  if (parsed.legs.length !== 1) return { error: t("errors.oneLeg") };
  const travelers = await travelerIds(tripId, formData);
  if (travelers.length === 0) return { error: t("errors.chooseTraveler") };

  const [leg] = parsed.legs;
  const { confirmation, seats, notes } = parsed;
  let fromLat = flight.fromLat;
  let fromLng = flight.fromLng;
  let toLat = flight.toLat;
  let toLng = flight.toLng;
  if (leg.fromAirport !== flight.fromAirport || leg.toAirport !== flight.toAirport) {
    const [fromPoint, toPoint] = await Promise.all([
      leg.fromAirport === flight.fromAirport ? null : geocodeAddress(`${leg.fromAirport} airport`),
      leg.toAirport === flight.toAirport ? null : geocodeAddress(`${leg.toAirport} airport`),
    ]);
    if (leg.fromAirport !== flight.fromAirport) {
      fromLat = fromPoint?.lat ?? null;
      fromLng = fromPoint?.lng ?? null;
    }
    if (leg.toAirport !== flight.toAirport) {
      toLat = toPoint?.lat ?? null;
      toLng = toPoint?.lng ?? null;
    }
  }

  // A lookup brings the airline's own flying time; hand-typed times get it from the airports' time zones.
  const point = (lat: number | null, lng: number | null) => (lat != null && lng != null ? { lat, lng } : null);
  const durationMinutes =
    leg.durationMinutes ??
    (await Promise.all([timeZoneAt(point(fromLat, fromLng)), timeZoneAt(point(toLat, toLng))]).then(([fromZone, toZone]) =>
      durationFromLocalTimes(leg.departAt, fromZone, leg.arriveAt, toZone),
    ));

  await prisma.flight.update({
    where: { id: flightId },
    data: {
      ...leg,
      durationMinutes,
      fromLat,
      fromLng,
      toLat,
      toLng,
      confirmation,
      seats,
      notes,
      travelers: {
        deleteMany: {},
        create: travelers.map((userId) => ({ userId })),
      },
    },
  });

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/schedule`);
  await notifyTrip(tripId, user.id, {
    kind: "FLIGHT",
    message: "flightUpdated",
    values: { name: user.name ?? "", item: `${leg.airline} ${leg.flightNumber}` },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

/** The journeys a flight number departs on a local date, each one or more legs, to prefill the flight form. */
export async function lookupFlight(tripId: string, flightNumberRaw: string, date: string) {
  const { user } = await requireTrip(tripId);
  const flightNumber = normalizeFlightNumber(flightNumberRaw);
  const t = await getT("schedule");
  if (!flightNumber) return { error: t("errors.flightNumber") };
  if (!parseDate(date)) return { error: t("errors.departDateFirst") };
  // Each lookup is a paid API call, so keep one traveler from running through the quota.
  if (!takeRateLimit(`flight-lookup:${user.id}`, 30, 60 * 60 * 1000).ok) {
    return { error: t("errors.tooManyLookups") };
  }
  const result = await fetchFlights(flightNumber, date);
  if ("error" in result) return { error: t(`errors.${result.error}`) };
  if (result.journeys.length === 0) {
    return { error: t("errors.noFlight", { number: flightNumber }) };
  }
  return { journeys: result.journeys };
}

export async function createPlan(tripId: string, state: unknown, formData: FormData) {
  const kind = String(formData.get("kind") ?? "");
  if (kind === "FLIGHT") return createFlight(tripId, state, formData);
  if (kind === "STAY") return createStay(tripId, state, formData);
  if (kind === "TRANSIT") return createTransport(tripId, state, formData);
  return createScheduleItem(tripId, state, formData);
}

export async function deleteFlight(tripId: string, flightId: string) {
  const t = await getT("schedule");
  const { user } = await requireTrip(tripId);
  const flight = await prisma.flight.findFirst({ where: { id: flightId, tripId } });
  if (!flight) return { error: t("errors.flightNotFound") };
  await prisma.flight.delete({ where: { id: flightId } });
  await deleteExpenseById(flight.expenseId);
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "FLIGHT",
    message: "flightRemoved",
    values: { name: user.name ?? "", item: `${flight.airline} ${flight.flightNumber}` },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

const MAX_STAY_LINKS = 10;

/** The stay's links, from every "link" field: blanks dropped, "booking.com/..." given https://, duplicates merged. */
function readStayLinks(formData: FormData): string[] | "invalid" | "tooMany" {
  const links: string[] = [];
  for (const value of formData.getAll("link")) {
    const text = String(value).trim();
    if (!text) continue;
    let url: URL;
    try {
      url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
    } catch {
      return "invalid";
    }
    if ((url.protocol !== "https:" && url.protocol !== "http:") || !url.hostname.includes(".") || text.length > 2000) {
      return "invalid";
    }
    if (!links.includes(url.href)) links.push(url.href);
  }
  return links.length > MAX_STAY_LINKS ? "tooMany" : links;
}

export async function createStay(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("schedule");
  const { user } = await requireTrip(tripId);
  const name = String(formData.get("name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim() || null;
  const destinationId = String(formData.get("destinationId") ?? "") || null;
  const checkIn = parseDateTime(String(formData.get("checkIn") ?? "").slice(0, 16));
  const checkOut = parseDateTime(String(formData.get("checkOut") ?? "").slice(0, 16));
  const confirmation = String(formData.get("confirmation") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const links = readStayLinks(formData);

  if (!name) return { error: t("errors.stayName") };
  if (links === "invalid") return { error: t("errors.linkInvalid") };
  if (links === "tooMany") return { error: t("errors.linksMax", { max: MAX_STAY_LINKS }) };
  if (!checkIn || !checkOut) return { error: t("errors.stayTimes") };
  if (checkOut <= checkIn) return { error: t("errors.checkoutAfter") };

  if (destinationId) {
    const destination = await prisma.destination.findFirst({ where: { id: destinationId, tripId } });
    if (!destination) return { error: t("errors.destinationMissing") };
  }

  const point = address ? await geocodeAddress(address) : null;
  const cost = await optionalCost(tripId, user.id, name, "STAY", checkIn, formData, notes);
  if ("error" in cost) return cost;

  await prisma.stay.create({
    data: {
      tripId,
      destinationId,
      name,
      address,
      lat: point?.lat,
      lng: point?.lng,
      checkIn,
      checkOut,
      confirmation,
      notes,
      links,
      expenseId: cost.expenseId,
    },
  });

  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "STAY",
    message: "stayAdded",
    values: { name: user.name ?? "", item: name },
    href: `/trips/${tripId}/stays`,
  });
  return { ok: true };
}

export async function updateStay(tripId: string, stayId: string, _: unknown, formData: FormData) {
  const t = await getT("schedule");
  const { user } = await requireTrip(tripId);
  const stay = await prisma.stay.findFirst({ where: { id: stayId, tripId } });
  if (!stay) return { error: t("errors.stayNotFound") };

  const name = String(formData.get("name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim() || null;
  const destinationId = String(formData.get("destinationId") ?? "") || null;
  const checkIn = parseDateTime(String(formData.get("checkIn") ?? "").slice(0, 16));
  const checkOut = parseDateTime(String(formData.get("checkOut") ?? "").slice(0, 16));
  const confirmation = String(formData.get("confirmation") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const links = readStayLinks(formData);

  if (!name) return { error: t("errors.stayName") };
  if (links === "invalid") return { error: t("errors.linkInvalid") };
  if (links === "tooMany") return { error: t("errors.linksMax", { max: MAX_STAY_LINKS }) };
  if (!checkIn || !checkOut) return { error: t("errors.stayTimes") };
  if (checkOut <= checkIn) return { error: t("errors.checkoutAfter") };

  if (destinationId) {
    const destination = await prisma.destination.findFirst({ where: { id: destinationId, tripId } });
    if (!destination) return { error: t("errors.destinationMissing") };
  }

  const point = address && address !== stay.address ? await geocodeAddress(address) : null;

  await prisma.stay.update({
    where: { id: stayId },
    data: {
      name,
      address,
      destinationId,
      checkIn,
      checkOut,
      confirmation,
      notes,
      links,
      lat: address ? (point?.lat ?? stay.lat) : null,
      lng: address ? (point?.lng ?? stay.lng) : null,
    },
  });

  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "STAY",
    message: "stayUpdated",
    values: { name: user.name ?? "", item: name },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

export async function deleteStay(tripId: string, stayId: string) {
  const t = await getT("schedule");
  const { user } = await requireTrip(tripId);
  const stay = await prisma.stay.findFirst({ where: { id: stayId, tripId } });
  if (!stay) return { error: t("errors.stayNotFound") };
  await prisma.stay.delete({ where: { id: stayId } });
  await deleteExpenseById(stay.expenseId);
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "STAY",
    message: "stayRemoved",
    values: { name: user.name ?? "", item: stay.name },
    href: `/trips/${tripId}/stays`,
  });
  return { ok: true };
}

/**
 * One place from the plan form: the point picked from place search, or the typed text looked up now.
 * `{prefix}Name` empty means no place.
 */
async function readPlace(formData: FormData, prefix: "place" | "to") {
  const text = (key: string) => String(formData.get(`${prefix}${key}`) ?? "").trim();
  const name = text("Name").slice(0, 200) || null;
  if (!name) return { name: null, placeId: null, lat: null, lng: null };
  const lat = Number(text("Lat"));
  const lng = Number(text("Lng"));
  if (text("Lat") && text("Lng") && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    return { name, placeId: text("PlaceId").slice(0, 300) || null, lat, lng };
  }
  const point = await geocodeAddress(name);
  return { name, placeId: null, lat: point?.lat ?? null, lng: point?.lng ?? null };
}

/** The plan's place columns: From and To for a transfer, only the first place for any other kind. */
async function readPlanPlaces(formData: FormData, kind: string) {
  const [from, to] = await Promise.all([
    readPlace(formData, "place"),
    kind === "TRANSFER" ? readPlace(formData, "to") : null,
  ]);
  return {
    placeName: from.name,
    placeId: from.placeId,
    lat: from.lat,
    lng: from.lng,
    toPlaceName: to?.name ?? null,
    toPlaceId: to?.placeId ?? null,
    toLat: to?.lat ?? null,
    toLng: to?.lng ?? null,
  };
}

export async function createScheduleItem(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("schedule");
  const { user, trip } = await requireTrip(tripId);
  const title = String(formData.get("title") ?? "").trim();
  const kind = String(formData.get("kind") ?? "OTHER");
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!title) return { error: t("errors.planName") };
  if (!SCHEDULE_KINDS.includes(kind as (typeof SCHEDULE_KINDS)[number])) return { error: t("errors.chooseKind") };
  const when = readScheduleWhen(formData, trip);
  if ("error" in when) return { error: t(`errors.${when.error}`, { max: when.max ?? 0 }) };
  if ("empty" in when) return { error: t("errors.chooseStart") };
  const places = await readPlanPlaces(formData, kind);

  const times = [{ startAt: when.startAt, endAt: when.endAt }, ...repeatTimes(when)];
  // Copies share a series id so the edit form can show and manage all their days together.
  const seriesId = times.length > 1 ? randomUUID() : null;
  await prisma.scheduleItem.createMany({
    data: times.map(({ startAt, endAt }) => ({
      tripId,
      title,
      kind,
      startAt,
      endAt,
      allDay: when.allDay,
      seriesId,
      notes,
      ...places,
    })),
  });
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "planAdded",
    values: { name: user.name ?? "", item: title, count: times.length },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

export async function updateScheduleItem(tripId: string, itemId: string, _: unknown, formData: FormData) {
  const t = await getT("schedule");
  const { user, trip } = await requireTrip(tripId);
  const item = await prisma.scheduleItem.findFirst({ where: { id: itemId, tripId } });
  if (!item) return { error: t("errors.planNotFound") };

  const title = String(formData.get("title") ?? "").trim();
  const kind = String(formData.get("kind") ?? "OTHER");
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!title) return { error: t("errors.planName") };
  if (!SCHEDULE_KINDS.includes(kind as (typeof SCHEDULE_KINDS)[number])) return { error: t("errors.chooseKind") };
  const when = readScheduleWhen(formData, trip);
  if ("error" in when) return { error: t(`errors.${when.error}`, { max: when.max ?? 0 }) };
  if ("empty" in when) return { error: t("errors.chooseStart") };
  const { allDay } = when;
  // The form sends back each saved point with its place, so only new or retyped places are looked up.
  const places = await readPlanPlaces(formData, kind);

  // The form's days describe the whole series, so edits apply to every day of it.
  const members = item.seriesId
    ? await prisma.scheduleItem.findMany({ where: { tripId, seriesId: item.seriesId }, select: { id: true, startAt: true } })
    : [item];
  const plan = planSeries(when, item.id, members);
  const seriesId = item.seriesId ?? (plan.create.length > 0 ? randomUUID() : null);
  const shared = { title, kind, allDay, notes, ...places, seriesId };

  await prisma.$transaction([
    ...plan.update.map(({ id, startAt, endAt }) =>
      prisma.scheduleItem.update({ where: { id }, data: { ...shared, startAt, endAt } }),
    ),
    prisma.scheduleItem.deleteMany({ where: { tripId, id: { in: plan.remove } } }),
    prisma.scheduleItem.createMany({ data: plan.create.map((timing) => ({ tripId, ...shared, ...timing })) }),
  ]);
  revalidatePath(`/trips/${tripId}`);
  const days = plan.update.length + plan.create.length;
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "planUpdated",
    values: { name: user.name ?? "", item: title, count: days },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

export async function deleteScheduleItem(tripId: string, itemId: string) {
  const t = await getT("schedule");
  const { user } = await requireTrip(tripId);
  const item = await prisma.scheduleItem.findFirst({ where: { id: itemId, tripId } });
  if (!item) return { error: t("errors.planNotFound") };
  await prisma.scheduleItem.delete({ where: { id: itemId } });
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "planRemoved",
    values: { name: user.name ?? "", item: item.title },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

async function readTransportInput(formData: FormData, t: Translator<"transport">, tSchedule: Translator<"schedule">) {
  const text = (key: string, max = 200) => String(formData.get(key) ?? "").trim().slice(0, max) || null;
  const mode = String(formData.get("mode") ?? "");
  if (!TRANSPORT_MODES.includes(mode as TransportMode)) return { error: t("errors.mode") };
  const departAt = parseDateTime(String(formData.get("departAt") ?? "").slice(0, 16));
  const arriveAt = parseDateTime(String(formData.get("arriveAt") ?? "").slice(0, 16));
  if (!departAt || !arriveAt) return { error: t("errors.times") };
  // Local times on both ends, so a trip east can read a little earlier, but never by more than a day.
  if (arriveAt.getTime() < departAt.getTime() - 26 * 60 * 60 * 1000) return { error: tSchedule("errors.arriveAfter") };
  const [from, to] = await Promise.all([readPlace(formData, "place"), readPlace(formData, "to")]);
  if (!from.name) return { error: t("errors.from") };
  return {
    data: {
      mode,
      operator: text("operator", 80),
      number: text("number", 40),
      fromName: from.name,
      fromPlaceId: from.placeId,
      fromLat: from.lat,
      fromLng: from.lng,
      toName: to.name,
      toPlaceId: to.placeId,
      toLat: to.lat,
      toLng: to.lng,
      departAt,
      arriveAt,
      confirmation: text("confirmation", 80),
      // Free text: trains number coaches and seats ("Coach 7, 42 & 43"), unlike flight seats.
      seats: mode === "CAR" ? null : text("seats", 80),
      notes: text("notes", 2000),
    },
  };
}

export async function createTransport(tripId: string, _: unknown, formData: FormData) {
  const [t, tSchedule] = await Promise.all([getT("transport"), getT("schedule")]);
  const { user } = await requireTrip(tripId);
  const parsed = await readTransportInput(formData, t, tSchedule);
  if ("error" in parsed) return parsed;
  const travelers = await travelerIds(tripId, formData);
  if (travelers.length === 0) return { error: tSchedule("errors.chooseTraveler") };
  const { data } = parsed;
  const title = transportName(data, t);
  const cost = await optionalCost(
    tripId,
    user.id,
    title,
    data.mode === "TRAIN" ? "TRAIN" : "TRANSPORT",
    data.departAt,
    formData,
    data.notes,
  );
  if ("error" in cost) return cost;
  await prisma.transport.create({
    data: {
      tripId,
      ...data,
      expenseId: cost.expenseId,
      travelers: { create: travelers.map((userId) => ({ userId })) },
    },
  });
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "TRANSPORT",
    message: "transportAdded",
    values: { name: user.name ?? "", item: title },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

export async function updateTransport(tripId: string, transportId: string, _: unknown, formData: FormData) {
  const [t, tSchedule] = await Promise.all([getT("transport"), getT("schedule")]);
  const { user } = await requireTrip(tripId);
  const transport = await prisma.transport.findFirst({ where: { id: transportId, tripId } });
  if (!transport) return { error: t("errors.notFound") };
  const parsed = await readTransportInput(formData, t, tSchedule);
  if ("error" in parsed) return parsed;
  const travelers = await travelerIds(tripId, formData);
  if (travelers.length === 0) return { error: tSchedule("errors.chooseTraveler") };
  const { data } = parsed;
  await prisma.transport.update({
    where: { id: transportId },
    data: {
      ...data,
      travelers: { deleteMany: {}, create: travelers.map((userId) => ({ userId })) },
    },
  });
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "TRANSPORT",
    message: "transportUpdated",
    values: { name: user.name ?? "", item: transportName(data, t) },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

export async function deleteTransport(tripId: string, transportId: string) {
  const t = await getT("transport");
  const { user } = await requireTrip(tripId);
  const transport = await prisma.transport.findFirst({ where: { id: transportId, tripId } });
  if (!transport) return { error: t("errors.notFound") };
  await prisma.transport.delete({ where: { id: transportId } });
  await deleteExpenseById(transport.expenseId);
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "TRANSPORT",
    message: "transportRemoved",
    values: { name: user.name ?? "", item: transportName(transport, t) },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}
