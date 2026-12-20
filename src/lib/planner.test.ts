import assert from "node:assert/strict";
import test from "node:test";
import {
  bookingSearchUrl,
  planSummary,
  isKnownHost,
  lineTotal,
  linksOnlyOptions,
  nightsBetween,
  optionProblems,
  optionToTrip,
  PlanOption,
  TripBrief,
  type PlanLine,
  withPropertyLinks,
  pickBookingPage,
  legDirections,
} from "./planner.ts";

const brief = TripBrief.parse({
  origin: "Tel Aviv",
  adults: 4,
  childAges: [],
  dates: { kind: "exact", start: "2027-01-10", end: "2027-01-17" },
  places: ["Bansko"],
  purpose: "ski",
  budget: { kind: "perPerson", amount: 1500, currency: "EUR" },
  stay: "any",
  car: "maybe",
});

const flight = (start: string, end: string, extra: Partial<PlanLine> = {}): PlanLine => ({
  category: "flight",
  title: "Wizz Air TLV → SOF",
  provider: "Wizz Air",
  url: "https://wizzair.com",
  price: { amount: 120, currency: "EUR", per: "person", kind: "estimate" },
  start,
  end,
  why: "Cheapest direct flight.",
  ...extra,
});

const stay = (start: string, end: string): PlanLine => ({
  category: "stay",
  title: "Hotel Strazhite",
  provider: "Booking.com",
  url: "https://www.booking.com/hotel/bg/strazhite.html",
  price: { amount: 90, currency: "EUR", per: "night", kind: "estimate" },
  start,
  end,
  place: "Bansko",
  property: "Hotel Strazhite",
  why: "Ten minutes from the gondola.",
});

const option = (lines: PlanLine[]): PlanOption =>
  PlanOption.parse({
    tier: "budget",
    title: "Bansko ski week",
    pitch: "Cheapest week with a direct flight.",
    startDate: "2027-01-10",
    endDate: "2027-01-17",
    places: [{ name: "Bansko", startDate: "2027-01-10", endDate: "2027-01-17" }],
    lines,
  });

test("the brief rejects an end before the start and an event trip without an event", () => {
  const bad = { ...brief, dates: { kind: "exact", start: "2027-01-17", end: "2027-01-10" } };
  assert.equal(TripBrief.safeParse(bad).success, false);
  assert.equal(TripBrief.safeParse({ ...brief, purpose: "event" }).success, false);
});

test("line totals scale per person and per night", () => {
  assert.equal(lineTotal(flight("2027-01-10T07:00", "2027-01-10T09:30"), 4), 480);
  assert.equal(lineTotal(stay("2027-01-10T15:00", "2027-01-17T11:00"), 4), 630);
  assert.equal(lineTotal({ ...stay("2027-01-10T15:00", "2027-01-17T11:00"), price: null }, 4), null);
  assert.equal(nightsBetween("2027-01-10", "2027-01-17"), 7);
});

test("a complete option has no problems", () => {
  const good = option([flight("2027-01-10T07:00", "2027-01-10T09:30"), flight("2027-01-17T10:00", "2027-01-17T13:00"), stay("2027-01-10T15:00", "2027-01-17T11:00")]);
  assert.deepEqual(optionProblems(good, brief), []);
});

test("problems name uncovered nights, missing transport and dates outside the window", () => {
  const gap = option([flight("2027-01-10T07:00", "2027-01-10T09:30"), stay("2027-01-10T15:00", "2027-01-15T11:00")]);
  assert.match(optionProblems(gap, brief).join(" "), /2 night\(s\) starting 2027-01-15/);

  const noWay = option([stay("2027-01-10T15:00", "2027-01-17T11:00")]);
  assert.match(optionProblems(noWay, brief).join(" "), /how to get there/);

  const late = { ...option([flight("2027-01-10T07:00", "2027-01-10T09:30"), stay("2027-01-10T15:00", "2027-01-17T11:00")]), endDate: "2027-01-20" };
  assert.match(optionProblems(late, brief).join(" "), /outside/);
});

test("a flexible brief checks the number of nights", () => {
  const flexible = TripBrief.parse({ ...brief, dates: { kind: "flexible", earliest: "2027-01-05", latest: "2027-02-20", minNights: 4, maxNights: 5 } });
  const week = option([flight("2027-01-10T07:00", "2027-01-10T09:30"), stay("2027-01-10T15:00", "2027-01-17T11:00")]);
  assert.match(optionProblems(week, flexible).join(" "), /7 nights; the traveler wants 4–5/);
});

test("known hosts include airlines and booking sites, not look-alikes", () => {
  assert.ok(isKnownHost("https://www.booking.com/hotel/bg/x.html"));
  assert.ok(isKnownHost("https://wizzair.com/en-gb"));
  assert.ok(!isKnownHost("https://booking.com.example.net/"));
  assert.ok(!isKnownHost("not a url"));
});

test("search links carry dates, adults and each child's age", () => {
  const url = new URL(bookingSearchUrl("Bansko", "2027-01-10", "2027-01-17", 2, [4, 9]));
  assert.equal(url.searchParams.get("checkin"), "2027-01-10");
  assert.equal(url.searchParams.get("group_children"), "2");
  assert.deepEqual(url.searchParams.getAll("age"), ["4", "9"]);
});

test("the links-only plan has a flight, two stay searches and a car per place", () => {
  const [first] = linksOnlyOptions(brief, "en");
  assert.equal(first.title, "Bansko");
  assert.deepEqual(first.lines.map((line) => line.category), ["flight", "stay", "stay", "car"]);
  assert.ok(first.lines.every((line) => line.price === null));
  assert.deepEqual(optionProblems(first, brief), []);
  assert.deepEqual(linksOnlyOptions({ ...brief, places: [] }, "en"), []);
});

test("an option becomes flights, stays, budget rows and extras", () => {
  const draft = optionToTrip(
    option([
      flight("2027-01-10T07:00", "2027-01-10T09:30", { flightNumber: "W6 4327", fromAirport: "TLV", toAirport: "SOF" }),
      flight("2027-01-17T10:00", "2027-01-17T13:00"),
      stay("2027-01-10T15:00", "2027-01-17T11:00"),
      { ...stay("2027-01-10T15:00", "2027-01-17T11:00"), provider: "Airbnb", url: "https://www.airbnb.com/s/Bansko/homes", price: null },
      { category: "extra", title: "Ski pass, 6 days", provider: "Bansko ski area", url: "https://www.banskoski.com", price: { amount: 280, currency: "EUR", per: "person", kind: "estimate" }, why: "Six days of skiing." },
    ]),
    brief,
  );
  assert.equal(draft.flights.length, 1);
  assert.equal(draft.flights[0].airline, "Wizz Air");
  assert.equal(draft.flights[0].flightNumber, "W64327");
  assert.equal(draft.stays.length, 1);
  assert.equal(draft.stays[0].links.length, 2);
  // The return flight without a number stays a budget row and an extra link.
  assert.equal(draft.extras.length, 2);
  assert.deepEqual(
    draft.budget.map((row) => [row.kind, row.amount]),
    [
      ["FLIGHT", 480],
      ["FLIGHT", 480],
      ["LODGING", 630],
      ["CUSTOM", 1120],
    ],
  );
});

test("a priced stay needs its property, and links to a search for it with the dates", () => {
  const unnamed = option([flight("2027-01-10T07:00", "2027-01-10T09:30"), { ...stay("2027-01-10T15:00", "2027-01-17T11:00"), property: undefined }]);
  assert.match(optionProblems(unnamed, brief).join(" "), /needs property/);

  const named = option([
    flight("2027-01-10T07:00", "2027-01-10T09:30"),
    { ...stay("2027-01-10T15:00", "2027-01-17T11:00"), url: "https://www.booking.com/searchresults.html?ss=Bansko", property: "Hotel Strazhite" },
  ]);
  assert.deepEqual(optionProblems(named, brief), []);
  const url = new URL(withPropertyLinks(named, brief).lines[1].url);
  assert.equal(url.searchParams.get("ss"), "Hotel Strazhite, Bansko");
  assert.equal(url.searchParams.get("checkin"), "2027-01-10");
  assert.equal(url.searchParams.get("checkout"), "2027-01-17");
  assert.equal(url.searchParams.get("group_adults"), "4");

  // The property's own Booking.com page is kept, in the default language, with the dates added.
  const found = { ...named, lines: [named.lines[0], { ...named.lines[1], url: "https://www.booking.com/hotel/bg/strazhite.en-gb.html?aid=1" }] };
  const page = new URL(withPropertyLinks(found, brief).lines[1].url);
  assert.equal(page.origin + page.pathname, "https://www.booking.com/hotel/bg/strazhite.html");
  assert.equal(page.searchParams.get("checkin"), "2027-01-10");
  assert.equal(page.searchParams.get("group_adults"), "4");
  assert.equal(page.searchParams.get("ss"), null);
});

test("a stay's Booking.com page is only taken from a result that names the property", () => {
  const results = [
    { url: "https://www.booking.com/searchresults.html?ss=Val+Thorens", title: "Hotels in Val Thorens" },
    { url: "https://www.booking.com/hotel/fr/le-val-thorens.html", title: "Le Val Thorens, Val Thorens – Updated prices" },
    { url: "https://www.booking.com/hotel/fr/fitz-roy.en-gb.html", title: "Hôtel Fitz Roy, Val Thorens – Updated 2027 Prices" },
  ];
  assert.equal(pickBookingPage(results, "Hôtel Fitz Roy"), "https://www.booking.com/hotel/fr/fitz-roy.en-gb.html");
  assert.equal(pickBookingPage(results, "Hotel Le Sherpa"), null);
  assert.equal(pickBookingPage([{ url: "https://www.booking.com/hotel/fr/fitz-roy-evil.html.example.com/x" }], "Fitz Roy"), null);
});

test("a saved plan is summed up by its tier, title and kinds of part", () => {
  const summary = planSummary(option([flight("2027-01-10T07:00", "2027-01-10T09:30"), stay("2027-01-10T15:00", "2027-01-17T11:00"), flight("2027-01-17T10:00", "2027-01-17T13:00")]));
  assert.deepEqual(summary, { tier: "budget", title: "Bansko ski week", parts: ["flight", "stay"] });
});

test("flights in the first half of the trip go there, the rest come back", () => {
  const trip = option([
    flight("2027-01-10T07:00", "2027-01-10T09:30"),
    stay("2027-01-10T15:00", "2027-01-17T11:00"),
    flight("2027-01-17T12:00", "2027-01-17T15:00"),
  ]);
  assert.deepEqual(legDirections(trip), ["outbound", "return"]);
  const untimed = { ...trip, lines: trip.lines.map((line) => ({ ...line, start: undefined })) };
  assert.deepEqual(legDirections(untimed), ["outbound", "return"]);
  assert.deepEqual(legDirections(trip, "transfer"), []);
});
