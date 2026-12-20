import assert from "node:assert/strict";
import test from "node:test";
import { AssistantProposal, operationProblems, tripGaps, type TripSnapshot } from "./assistant.ts";

const trip: TripSnapshot = {
  name: "Tignes week",
  startDate: "2027-03-13",
  endDate: "2027-03-20",
  currency: "EUR",
  travelers: 2,
  purpose: "ski",
  destinations: [{ name: "Tignes", startDate: "2027-03-13", endDate: "2027-03-20" }],
  flights: [
    { flightNumber: "LY345", airline: "El Al", fromAirport: "TLV", toAirport: "GVA", departAt: "2027-03-13T05:50", arriveAt: "2027-03-13T09:25", booked: true },
    { flightNumber: "LY346", airline: "El Al", fromAirport: "GVA", toAirport: "TLV", departAt: "2027-03-20T10:25", arriveAt: "2027-03-20T15:30", booked: false },
  ],
  stays: [{ name: "Résidence Le Lac", checkIn: "2027-03-13T16:00", checkOut: "2027-03-17T10:00", booked: true }],
  transports: [{ mode: "BUS", operator: "Alpine Fleet", fromName: "Geneva Airport", toName: "Tignes", departAt: "2027-03-13T11:00", arriveAt: "2027-03-13T14:00", booked: true }],
  transfers: [],
  activities: [],
  tasks: [],
  insurancePolicies: 0,
};

test("what are we missing: uncovered nights, a ride to the airport, unbooked ideas, insurance", () => {
  const gaps = tripGaps(trip, "2027-02-20");
  assert.deepEqual(gaps, [
    { kind: "nights", from: "2027-03-17", to: "2027-03-20" },
    { kind: "toAirport", flight: "LY346", airport: "GVA", date: "2027-03-20" },
    { kind: "unbooked", count: 1, days: 21 },
    { kind: "insurance" },
  ]);
  // Far from the trip, an unbooked idea isn't a gap yet; after the trip nothing is.
  assert.ok(!tripGaps(trip, "2026-12-20").some((gap) => gap.kind === "unbooked"));
  assert.deepEqual(tripGaps(trip, "2027-04-01"), []);
});

test("a ride counts only after landing, and a night flight covers its night", () => {
  const late = { ...trip, transports: [{ ...trip.transports[0], departAt: "2027-03-13T08:00" }] };
  assert.ok(tripGaps(late, "2026-12-20").some((gap) => gap.kind === "fromAirport"));
  const overnight = {
    ...trip,
    stays: [{ ...trip.stays[0], checkOut: "2027-03-19T10:00" }],
    flights: [trip.flights[0], { ...trip.flights[1], departAt: "2027-03-19T23:30", arriveAt: "2027-03-20T04:30" }],
  };
  assert.ok(!tripGaps(overnight, "2026-12-20").some((gap) => gap.kind === "nights"));
});

test("a proposal's changes must fit the trip", () => {
  const proposal = AssistantProposal.parse({
    summary: "Two more nights in Tignes and a ride back to Geneva.",
    operations: [
      { op: "addStay", name: "Hôtel Le Lévanna", checkIn: "2027-03-17T16:00", checkOut: "2027-03-20T10:00", url: "https://www.booking.com/hotel/fr/levanna.html", price: { amount: 690, currency: "EUR" }, why: "Same village, three nights." },
      { op: "addActivity", destination: "Val Thorens", title: "Snowshoe walk", date: "2027-03-18", price: null, why: "A rest day." },
      { op: "addStay", name: "Chalet", checkIn: "2027-03-21T16:00", checkOut: "2027-03-21T10:00", url: "https://example.com", price: null, why: "Wrong dates." },
    ],
  });
  assert.deepEqual(operationProblems(proposal.operations[0], trip), []);
  assert.match(operationProblems(proposal.operations[1], trip).join(" "), /isn't one of the trip's destinations/);
  assert.equal(operationProblems(proposal.operations[2], trip).length, 3);
  assert.throws(() => AssistantProposal.parse({ summary: "x".repeat(20), operations: [{ op: "addStay", name: "A", url: "javascript:alert(1)" }] }));
});
