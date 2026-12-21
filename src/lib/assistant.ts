import { z } from "zod";

/*
 * The trip assistant ("Ask Packstork"): what it may propose, the checks a proposal must pass, and the
 * "What are we missing?" check, which needs no AI. Pure, so it can be tested; the agent is in
 * assistant-agent.ts and applying a proposal in actions/assistant.ts.
 */

/** Local wall-clock date-time, "2027-03-13T15:00", like the rest of the trip. */
const LocalDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "YYYY-MM-DDTHH:mm, local time");
const LocalDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD");
const Url = z.string().url().max(2000).refine((url) => /^https?:\/\//i.test(url), "http(s) only");
const Price = z.object({ amount: z.number().positive().max(1_000_000), currency: z.string().regex(/^[A-Z]{3}$/) });
const Why = z.string().trim().min(3).max(400).describe("one or two sentences: why this, for this trip");

export const TRANSPORT_MODES = ["TRAIN", "BUS", "FERRY", "CAR", "OTHER"] as const;
export const BUDGET_KINDS = ["FLIGHT", "LODGING", "CAR", "CUSTOM"] as const;

/** One change the assistant may propose. Everything it adds is an idea ("Not booked yet") until someone books it. */
export const AssistantOperation = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("addStay"),
    name: z.string().trim().min(2).max(120).describe("the property's exact name"),
    place: z.string().trim().max(120).optional().describe("town or area"),
    checkIn: LocalDateTime,
    checkOut: LocalDateTime,
    url: Url,
    price: Price.nullable(),
    why: Why,
  }),
  z.object({
    op: z.literal("addFlight"),
    airline: z.string().trim().min(2).max(80),
    flightNumber: z.string().trim().regex(/^[A-Z0-9]{2,3}\s?\d{1,4}[A-Z]?$/i),
    fromAirport: z.string().regex(/^[A-Z]{3}$/),
    toAirport: z.string().regex(/^[A-Z]{3}$/),
    departAt: LocalDateTime,
    arriveAt: LocalDateTime,
    url: Url,
    price: Price.nullable(),
    why: Why,
  }),
  z.object({
    op: z.literal("addTransport"),
    mode: z.enum(TRANSPORT_MODES).describe("CAR is a rental car, pick-up to drop-off"),
    operator: z.string().trim().max(80).optional(),
    fromName: z.string().trim().min(2).max(120),
    toName: z.string().trim().max(120).optional(),
    departAt: LocalDateTime,
    arriveAt: LocalDateTime,
    url: Url.optional(),
    price: Price.nullable(),
    why: Why,
  }),
  z.object({
    op: z.literal("addActivity"),
    destination: z.string().trim().min(1).max(120).describe("the name of one of the trip's destinations, exactly"),
    title: z.string().trim().min(2).max(120),
    date: LocalDate.optional().describe("the day, if it has one"),
    time: z.string().regex(/^\d{2}:\d{2}$/).optional().describe("start time, HH:mm"),
    url: Url.optional(),
    price: Price.nullable(),
    why: Why,
  }),
  z.object({
    op: z.literal("addTask"),
    title: z.string().trim().min(2).max(120),
    note: z.string().trim().max(400).optional(),
    daysBefore: z.number().int().min(0).max(365).describe("due this many days before the trip starts"),
    forEveryone: z.boolean().describe("true when every traveler must do it (insurance), false for one person"),
  }),
  z.object({
    op: z.literal("addBudgetRow"),
    kind: z.enum(BUDGET_KINDS),
    label: z.string().trim().min(2).max(120),
    amount: z.number().positive().max(1_000_000),
    currency: z.string().regex(/^[A-Z]{3}$/),
    note: z.string().trim().max(300).optional(),
  }),
]);
export type AssistantOperation = z.infer<typeof AssistantOperation>;

export const AssistantProposal = z.object({
  summary: z.string().trim().min(3).max(1200).describe("the answer to the traveler, a few sentences"),
  operations: z.array(AssistantOperation).max(8),
});
export type AssistantProposal = z.infer<typeof AssistantProposal>;

/** What the assistant reads: the trip, with times as local wall-clock strings. */
export type TripSnapshot = {
  name: string;
  startDate: string;
  endDate: string;
  currency: string;
  travelers: number;
  purpose: string | null;
  destinations: { name: string; startDate: string; endDate: string }[];
  flights: { flightNumber: string; airline: string; fromAirport: string; toAirport: string; departAt: string; arriveAt: string; booked: boolean }[];
  stays: { name: string; checkIn: string; checkOut: string; booked: boolean }[];
  transports: { mode: string; operator: string | null; fromName: string; toName: string | null; departAt: string; arriveAt: string; booked: boolean }[];
  /** Schedule items of the transfer kind: a ride someone planned by hand. */
  transfers: { title: string; startAt: string }[];
  activities: { title: string; destination: string; startAt: string | null }[];
  tasks: string[];
  insurancePolicies: number;
};

const day = (value: string) => value.slice(0, 10);
const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** What's wrong with one operation for this trip, in words the agent can fix. Empty when it's fine. */
export function operationProblems(op: AssistantOperation, trip: TripSnapshot): string[] {
  const problems: string[] = [];
  const inTrip = (date: string, label: string, slack = 0) => {
    if (day(date) < addDays(trip.startDate, -slack) || day(date) > addDays(trip.endDate, slack)) {
      problems.push(`${label} ${day(date)} is outside the trip (${trip.startDate} to ${trip.endDate}).`);
    }
  };
  switch (op.op) {
    case "addStay":
      inTrip(op.checkIn, "Check-in");
      inTrip(op.checkOut, "Check-out");
      if (day(op.checkOut) <= day(op.checkIn)) problems.push("Check-out must be at least a night after check-in.");
      break;
    case "addFlight":
      // A day either side: a flight the night before, or landing the morning after.
      inTrip(op.departAt, "Departure", 1);
      inTrip(op.arriveAt, "Arrival", 1);
      if (op.fromAirport === op.toAirport) problems.push("A flight needs two different airports.");
      break;
    case "addTransport":
      inTrip(op.departAt, "Departure", 1);
      inTrip(op.arriveAt, "Arrival", 1);
      if (op.arriveAt < op.departAt) problems.push("Arrival is before departure.");
      break;
    case "addActivity": {
      const destination = trip.destinations.find((place) => place.name.toLowerCase() === op.destination.toLowerCase());
      if (!destination) problems.push(`"${op.destination}" isn't one of the trip's destinations (${trip.destinations.map((place) => place.name).join(", ") || "none yet"}).`);
      if (op.date) inTrip(op.date, "The activity's day");
      if (op.time && !op.date) problems.push("An activity with a time needs a date.");
      break;
    }
    case "addTask":
    case "addBudgetRow":
      break;
  }
  return problems;
}

/* ----------------------------------------------------------------------------------------------------
 * "What are we missing?" without AI: gaps anyone can see in the trip's own data.
 * -------------------------------------------------------------------------------------------------- */

export type TripGap =
  /** Nights from `from` up to (not including) `to` have no stay. */
  | { kind: "nights"; from: string; to: string }
  /** A flight lands and nothing takes the travelers on from the airport that day. */
  | { kind: "fromAirport"; flight: string; airport: string; date: string }
  /** A flight leaves and nothing gets the travelers to the airport that day. */
  | { kind: "toAirport"; flight: string; airport: string; date: string }
  /** Ideas still not booked with the trip close. */
  | { kind: "unbooked"; count: number; days: number }
  /** No insurance policy on the trip. */
  | { kind: "insurance" };

/** Days before the trip from which an unbooked idea is worth a nudge. */
const SOON_DAYS = 30;

export function tripGaps(trip: TripSnapshot, today: string): TripGap[] {
  const gaps: TripGap[] = [];
  if (today > trip.endDate) return gaps;

  // Nights: each date from the first day to the night before the last, covered by a stay or a night flight.
  let from: string | null = null;
  for (let night = trip.startDate; night < trip.endDate; night = addDays(night, 1)) {
    const covered =
      trip.stays.some((stay) => day(stay.checkIn) <= night && night < day(stay.checkOut)) ||
      trip.flights.some((flight) => day(flight.departAt) === night && day(flight.arriveAt) > night);
    if (!covered && from === null) from = night;
    if (covered && from !== null) {
      gaps.push({ kind: "nights", from, to: night });
      from = null;
    }
  }
  if (from !== null) gaps.push({ kind: "nights", from, to: trip.endDate });

  // Airports: a flight into the trip with no ride on from the airport that day, and the same for leaving.
  const middle = (Date.parse(trip.startDate) + Date.parse(trip.endDate)) / 2;
  const rideOn = (date: string, after?: string, before?: string) =>
    trip.transports.some((ride) => day(ride.departAt) === date && (!after || ride.departAt >= after) && (!before || ride.departAt <= before)) ||
    trip.transfers.some((ride) => day(ride.startAt) === date && (!after || ride.startAt >= after) && (!before || ride.startAt <= before));
  for (const flight of trip.flights) {
    const outbound = Date.parse(day(flight.departAt)) <= middle;
    const label = `${flight.flightNumber}`.trim() || `${flight.fromAirport} → ${flight.toAirport}`;
    if (outbound && !rideOn(day(flight.arriveAt), flight.arriveAt)) {
      gaps.push({ kind: "fromAirport", flight: label, airport: flight.toAirport, date: day(flight.arriveAt) });
    }
    if (!outbound && !rideOn(day(flight.departAt), undefined, flight.departAt)) {
      gaps.push({ kind: "toAirport", flight: label, airport: flight.fromAirport, date: day(flight.departAt) });
    }
  }

  // Ideas not booked, once the trip is under a month away.
  const daysAway = Math.round((Date.parse(trip.startDate) - Date.parse(today)) / 86_400_000);
  const ideas = [...trip.flights, ...trip.stays, ...trip.transports].filter((item) => !item.booked).length;
  if (ideas > 0 && daysAway <= SOON_DAYS && daysAway >= 0) gaps.push({ kind: "unbooked", count: ideas, days: daysAway });

  if (trip.insurancePolicies === 0 && today <= trip.startDate) gaps.push({ kind: "insurance" });
  return gaps;
}
