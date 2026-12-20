import { z } from "zod";

/*
 * The trip planner's data: the brief a traveler fills in, the plan options the agent returns, the checks
 * that make an option usable, the search links that work without any provider, and the mapping from a
 * chosen option to the records of a new trip. No database or network here, so it is all unit-tested
 * (planner.test.ts). The agent lives in planner-agent.ts, the server actions in actions/planner.ts.
 */

export const PURPOSES = ["ski", "event", "city", "beach", "nature", "family", "gathering", "other"] as const;
export type Purpose = (typeof PURPOSES)[number];

export const TIERS = ["budget", "balanced", "comfort", "custom"] as const;
export const LINE_CATEGORIES = ["flight", "stay", "car", "transfer", "train", "extra", "other"] as const;
export type LineCategory = (typeof LINE_CATEGORIES)[number];

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
/** A local wall-clock time, "2027-01-10T07:35", as flights and stays store them. */
const localDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Use YYYY-MM-DDTHH:mm, local time");
const currency = z.string().regex(/^[A-Z]{3}$/, "Use a 3-letter currency code");

export const TripBrief = z
  .object({
    origin: z.string().trim().min(2).max(80),
    adults: z.number().int().min(1).max(20),
    childAges: z.array(z.number().int().min(0).max(17)).max(10),
    dates: z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("exact"), start: isoDate, end: isoDate }),
      z.object({
        kind: z.literal("flexible"),
        earliest: isoDate,
        latest: isoDate,
        minNights: z.number().int().min(1).max(60),
        maxNights: z.number().int().min(1).max(60),
      }),
    ]),
    /** Empty means "suggest somewhere". */
    places: z.array(z.string().trim().min(2).max(80)).max(5),
    placeHints: z.string().trim().max(300).optional(),
    purpose: z.enum(PURPOSES),
    event: z.object({ name: z.string().trim().min(2).max(120), date: isoDate }).optional(),
    budget: z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("perPerson"), amount: z.number().positive().max(1_000_000), currency }),
      z.object({ kind: z.literal("total"), amount: z.number().positive().max(1_000_000), currency }),
      z.object({ kind: z.literal("tiers"), currency }),
    ]),
    stay: z.enum(["any", "hotel", "apartment", "hostel", "chalet"]),
    car: z.enum(["yes", "no", "maybe"]),
    maxStops: z.number().int().min(0).max(2).optional(),
    note: z.string().trim().max(500).optional(),
  })
  .superRefine((brief, ctx) => {
    const [from, to] = brief.dates.kind === "exact" ? [brief.dates.start, brief.dates.end] : [brief.dates.earliest, brief.dates.latest];
    if (to < from) ctx.addIssue({ code: "custom", path: ["dates"], message: "end before start" });
    if (brief.dates.kind === "flexible" && brief.dates.maxNights < brief.dates.minNights) {
      ctx.addIssue({ code: "custom", path: ["dates"], message: "max nights below min nights" });
    }
    if (brief.purpose === "event" && !brief.event) ctx.addIssue({ code: "custom", path: ["event"], message: "event needed" });
  });
export type TripBrief = z.infer<typeof TripBrief>;

export const PlanLine = z.object({
  category: z.enum(LINE_CATEGORIES),
  title: z.string().trim().min(2).max(120).describe('What it is: "Wizz Air TLV → SOF", "Hotel Strazhite, 3 nights".'),
  provider: z.string().trim().min(1).max(60).describe('Who sells it: "Wizz Air", "Booking.com", "Hertz".'),
  url: z.string().url().describe("Where to book or check it. A search page with the dates filled in is fine."),
  /** Null when there is no price, e.g. a link-only line from the plan without the agent. */
  price: z
    .object({
      amount: z.number().nonnegative().max(1_000_000).describe("For the whole group unless per says otherwise."),
      currency,
      per: z.enum(["total", "person", "night", "day"]),
      kind: z.enum(["found", "estimate"]).describe('"found" only when read from a page you searched; otherwise "estimate".'),
      sourceUrl: z.string().url().optional().describe("The page the price came from, for found prices."),
    })
    .nullable(),
  /** The line's cost is part of another line's price, like the return leg of a return fare. */
  priceIncluded: z.boolean().optional().describe("true when this line costs nothing extra because another line's price covers it (the return leg of a return fare). Leave price null then."),
  /** Local wall-clock times, for flights, stays (check-in / check-out), cars and transfers. */
  start: localDateTime.optional(),
  end: localDateTime.optional(),
  /** Where it happens or starts: a stay's area, a pick-up point, the departure airport. */
  place: z.string().trim().max(120).optional(),
  /** Where a flight, car or transfer ends. */
  toPlace: z.string().trim().max(120).optional(),
  /** A flight's carrier and number when a specific flight was found, "W6 4327". */
  flightNumber: z
    .string()
    .trim()
    .regex(/^[A-Z0-9]{2}\s?\d{1,4}[A-Z]?$/)
    .optional(),
  /** IATA codes for flights. */
  fromAirport: z.string().regex(/^[A-Z]{3}$/).optional(),
  toAirport: z.string().regex(/^[A-Z]{3}$/).optional(),
  /** A stay's property: the hotel, apartment building or chalet's own name, as listed on booking sites. */
  property: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional()
    .describe('For stays: the property\'s exact name as booking sites list it, "Hotel Strazhite". Required for every stay except an Airbnb-style area search.'),
  why: z.string().trim().min(2).max(240).describe("One sentence on why this pick, in the traveler's language."),
});
export type PlanLine = z.infer<typeof PlanLine>;

export const PlanOption = z.object({
  tier: z.enum(TIERS),
  title: z.string().trim().min(2).max(80),
  pitch: z.string().trim().min(2).max(240).describe("One sentence: what this option trades off against the others."),
  startDate: isoDate,
  endDate: isoDate,
  places: z
    .array(z.object({ name: z.string().trim().min(2).max(80), startDate: isoDate, endDate: isoDate }))
    .min(1)
    .max(6),
  lines: z.array(PlanLine).min(1).max(40),
  /** Which of the brief's places this option was planned for. Set by the app, not the agent. */
  forPlace: z.string().max(80).optional().describe("Leave out: the app fills this in."),
});
export type PlanOption = z.infer<typeof PlanOption>;

/** Hosts a booking link may point at without being flagged. Others still work, marked unverified. */
const KNOWN_HOSTS = [
  "google.com",
  "skyscanner.net",
  "skyscanner.com",
  "kayak.com",
  "momondo.com",
  "kiwi.com",
  "booking.com",
  "airbnb.com",
  "hotels.com",
  "expedia.com",
  "agoda.com",
  "vrbo.com",
  "hostelworld.com",
  "rentalcars.com",
  "discovercars.com",
  "hertz.com",
  "sixt.com",
  "europcar.com",
  "avis.com",
  "trainline.com",
  "omio.com",
  "rome2rio.com",
  "flixbus.com",
  "ticketmaster.com",
  "getyourguide.com",
  "viator.com",
];

export function isKnownHost(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return KNOWN_HOSTS.some((known) => host === known || host.endsWith(`.${known}`)) || /(^|\.)(wizzair|ryanair|easyjet|elal|lufthansa|airfrance|britishairways|klm|turkishairlines|aegeanair|israir|arkia)\./.test(`.${host}`);
  } catch {
    return false;
  }
}

const DAY = 86_400_000;
const dayNumber = (iso: string) => Math.round(Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / DAY);
export const nightsBetween = (start: string, end: string) => dayNumber(end) - dayNumber(start);

export function travelerCount(brief: TripBrief) {
  return brief.adults + brief.childAges.length;
}

/** The dates an option may use: the exact dates, or the flexible window. */
export function briefWindow(brief: TripBrief) {
  return brief.dates.kind === "exact"
    ? { from: brief.dates.start, to: brief.dates.end }
    : { from: brief.dates.earliest, to: brief.dates.latest };
}

/** A line's price for the whole trip and group, in its own currency. Null when it has none. */
export function lineTotal(line: PlanLine, travelers: number) {
  if (!line.price) return null;
  const { amount, per } = line.price;
  if (per === "total") return amount;
  if (per === "person") return amount * travelers;
  // Per night or per day: the line's own dates say how many.
  if (!line.start || !line.end) return amount;
  const count = Math.max(1, nightsBetween(line.start, line.end) + (per === "day" ? 1 : 0));
  return amount * count;
}

/**
 * Checks an option the agent made and returns what to fix, in plain words for the agent. An empty list
 * means it can be shown. Totals are checked by the caller, which can convert currencies.
 */
export function optionProblems(option: PlanOption, brief: TripBrief): string[] {
  const problems: string[] = [];
  const window = briefWindow(brief);
  if (option.startDate < window.from || option.endDate > window.to) {
    problems.push(`Dates ${option.startDate}–${option.endDate} fall outside ${window.from}–${window.to}.`);
  }
  if (option.endDate < option.startDate) problems.push("endDate is before startDate.");
  const nights = nightsBetween(option.startDate, option.endDate);
  if (brief.dates.kind === "flexible" && (nights < brief.dates.minNights || nights > brief.dates.maxNights)) {
    problems.push(`The option is ${nights} nights; the traveler wants ${brief.dates.minNights}–${brief.dates.maxNights}.`);
  }
  if (brief.event && (brief.event.date < option.startDate || brief.event.date > option.endDate)) {
    problems.push(`The trip must include the event on ${brief.event.date}.`);
  }
  const getsThere = option.lines.some((line) => ["flight", "train", "car", "transfer"].includes(line.category));
  if (!getsThere) problems.push("Add how to get there and back (a flight, train, car or transfer line).");

  // Every night of the trip needs a stay.
  const stays = option.lines.filter((line) => line.category === "stay");
  if (nights > 0) {
    if (stays.length === 0) problems.push("Add where to stay.");
    else {
      const covered = new Set<number>();
      for (const stay of stays) {
        if (!stay.start || !stay.end) {
          problems.push(`Stay "${stay.title}" needs start (check-in) and end (check-out).`);
          continue;
        }
        for (let night = dayNumber(stay.start); night < dayNumber(stay.end); night++) covered.add(night);
      }
      const first = dayNumber(option.startDate);
      const missing = Array.from({ length: nights }, (_, index) => first + index).filter((night) => !covered.has(night));
      if (missing.length > 0 && stays.every((stay) => stay.start && stay.end)) {
        problems.push(`No stay covers ${missing.length} night(s) starting ${new Date(missing[0] * DAY).toISOString().slice(0, 10)}.`);
      }
    }
  }
  for (const line of option.lines) {
    if ((line.start && line.start.slice(0, 10) < window.from) || (line.end && line.end.slice(0, 10) > addDays(window.to, 1))) {
      problems.push(`"${line.title}" has dates outside the trip window.`);
    }
    if (line.start && line.end && line.end < line.start) problems.push(`"${line.title}" ends before it starts.`);
    if (line.price?.kind === "found" && !line.price.sourceUrl) problems.push(`"${line.title}" says found but has no sourceUrl.`);
    if (line.category === "stay" && line.price && !line.property && !/airbnb/i.test(line.provider)) {
      problems.push(`Stay "${line.title}" needs property: the hotel's or apartment's own name, so the traveler can find it.`);
    }
    if (line.category === "flight" && line.flightNumber && (!line.fromAirport || !line.toAirport || !line.start || !line.end)) {
      problems.push(`Flight "${line.title}" has a flight number, so it also needs fromAirport, toAirport, start and end.`);
    }
  }
  return problems;
}

export function addDays(iso: string, days: number) {
  return new Date((dayNumber(iso) + days) * DAY).toISOString().slice(0, 10);
}

/* ----------------------------------------------------------------------------------------------------
 * Search links. Each opens the provider's own search with the brief filled in, so a plan is useful even
 * when the agent can't run or finds no prices.
 * -------------------------------------------------------------------------------------------------- */

export function flightSearchUrl(from: string, to: string, out: string, back: string | null, adults: number, children: number) {
  const passengers = children > 0 ? `${adults} adults and ${children} children` : adults === 1 ? "1 adult" : `${adults} adults`;
  const q = back ? `Flights from ${from} to ${to} on ${out} returning ${back}, ${passengers}` : `One way flights from ${from} to ${to} on ${out}, ${passengers}`;
  return `https://www.google.com/travel/flights?${new URLSearchParams({ q }).toString()}`;
}

export function bookingSearchUrl(place: string, checkIn: string, checkOut: string, adults: number, childAges: number[]) {
  const params = new URLSearchParams({
    ss: place,
    checkin: checkIn,
    checkout: checkOut,
    group_adults: String(adults),
    group_children: String(childAges.length),
    no_rooms: String(Math.max(1, Math.ceil(adults / 2))),
  });
  for (const age of childAges) params.append("age", String(age));
  return `https://www.booking.com/searchresults.html?${params.toString()}`;
}

export function airbnbSearchUrl(place: string, checkIn: string, checkOut: string, adults: number, childAges: number[]) {
  const params = new URLSearchParams({
    checkin: checkIn,
    checkout: checkOut,
    adults: String(adults),
    children: String(childAges.filter((age) => age >= 2).length),
    infants: String(childAges.filter((age) => age < 2).length),
  });
  return `https://www.airbnb.com/s/${encodeURIComponent(place)}/homes?${params.toString()}`;
}

export function carSearchUrl(place: string, pickUp: string, dropOff: string) {
  const q = `car rental ${place} ${pickUp} to ${dropOff}`;
  return `https://www.google.com/search?${new URLSearchParams({ q }).toString()}`;
}

export function routeUrl(from: string, to: string) {
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", origin: from, destination: to }).toString()}`;
}

/**
 * The plan without the agent: for each place, a flight search, a Booking.com and an Airbnb search, and a
 * car search if wanted, all for the brief's dates. No prices. Used when the AI gateway isn't set up or
 * the agent fails, so the planner always gives the traveler somewhere to start.
 */
export function linksOnlyOptions(brief: TripBrief, locale: string): PlanOption[] {
  const start = brief.dates.kind === "exact" ? brief.dates.start : brief.dates.earliest;
  const end =
    brief.dates.kind === "exact"
      ? brief.dates.end
      : minIso(addDays(start, brief.dates.minNights), brief.dates.latest);
  const places = brief.places.length > 0 ? brief.places : [];
  if (places.length === 0) return [];
  const words = LINK_WORDS[locale as keyof typeof LINK_WORDS] ?? LINK_WORDS.en;
  const children = brief.childAges.length;
  return places.slice(0, 5).map((place): PlanOption => {
    const lines: PlanLine[] = [
      {
        category: "flight",
        title: `${brief.origin} → ${place}`,
        provider: "Google Flights",
        url: flightSearchUrl(brief.origin, place, start, end, brief.adults, children),
        price: null,
        start: `${start}T08:00`,
        end: `${end}T18:00`,
        why: words.flights,
      },
      {
        category: "stay",
        title: place,
        provider: "Booking.com",
        url: bookingSearchUrl(place, start, end, brief.adults, brief.childAges),
        price: null,
        start: `${start}T15:00`,
        end: `${end}T11:00`,
        place,
        why: words.booking,
      },
      {
        category: "stay",
        title: place,
        provider: "Airbnb",
        url: airbnbSearchUrl(place, start, end, brief.adults, brief.childAges),
        price: null,
        start: `${start}T15:00`,
        end: `${end}T11:00`,
        place,
        why: words.airbnb,
      },
    ];
    if (brief.car !== "no") {
      lines.push({
        category: "car",
        title: place,
        provider: "Google",
        url: carSearchUrl(place, start, end),
        price: null,
        start: `${start}T10:00`,
        end: `${end}T10:00`,
        place,
        why: words.car,
      });
    }
    return {
      tier: "custom",
      title: place,
      pitch: words.pitch,
      startDate: start,
      endDate: end,
      places: [{ name: place, startDate: start, endDate: end }],
      lines,
      forPlace: place,
    };
  });
}

const minIso = (a: string, b: string) => (a < b ? a : b);

/** The few words the links-only plan needs, in each app language (the agent writes its own). */
const LINK_WORDS = {
  en: { flights: "Flights for your dates and group.", booking: "Hotels and apartments for your dates.", airbnb: "Homes for your dates.", car: "Car hire for your dates.", pitch: "Search links with your dates filled in. Prices weren't checked." },
  he: { flights: "טיסות לתאריכים ולקבוצה שלכם.", booking: "מלונות ודירות לתאריכים שלכם.", airbnb: "בתים לתאריכים שלכם.", car: "השכרת רכב לתאריכים שלכם.", pitch: "קישורי חיפוש עם התאריכים שלכם. המחירים לא נבדקו." },
  es: { flights: "Vuelos para tus fechas y tu grupo.", booking: "Hoteles y apartamentos para tus fechas.", airbnb: "Alojamientos para tus fechas.", car: "Alquiler de coche para tus fechas.", pitch: "Enlaces de búsqueda con tus fechas. Los precios no se han comprobado." },
  fr: { flights: "Vols pour vos dates et votre groupe.", booking: "Hôtels et appartements pour vos dates.", airbnb: "Logements pour vos dates.", car: "Location de voiture pour vos dates.", pitch: "Liens de recherche avec vos dates. Les prix n'ont pas été vérifiés." },
  de: { flights: "Flüge für eure Daten und Gruppe.", booking: "Hotels und Apartments für eure Daten.", airbnb: "Unterkünfte für eure Daten.", car: "Mietwagen für eure Daten.", pitch: "Suchlinks mit euren Daten. Preise wurden nicht geprüft." },
  ru: { flights: "Рейсы на ваши даты и вашу группу.", booking: "Отели и апартаменты на ваши даты.", airbnb: "Жильё на ваши даты.", car: "Аренда авто на ваши даты.", pitch: "Ссылки на поиск с вашими датами. Цены не проверялись." },
};

/* ----------------------------------------------------------------------------------------------------
 * From a chosen option to a trip's records. Pure: the server action geocodes places and writes them.
 * -------------------------------------------------------------------------------------------------- */

export type TripDraft = {
  name: string;
  startDate: string;
  endDate: string;
  purpose: Purpose;
  destinations: { name: string; startDate: string; endDate: string }[];
  flights: {
    airline: string;
    flightNumber: string;
    fromAirport: string;
    toAirport: string;
    departAt: string;
    arriveAt: string;
    bookingUrl: string;
    price: PriceEstimate | null;
    notes: string;
  }[];
  stays: { name: string; address: string | null; checkIn: string; checkOut: string; bookingUrl: string; links: string[]; price: PriceEstimate | null; notes: string }[];
  transports: {
    mode: "CAR" | "TRAIN" | "BUS" | "OTHER";
    operator: string;
    fromName: string;
    toName: string | null;
    departAt: string;
    arriveAt: string;
    bookingUrl: string;
    price: PriceEstimate | null;
    notes: string;
  }[];
  /** Every priced line, for the budget plan, grouped by kind. */
  budget: { kind: "FLIGHT" | "LODGING" | "CAR" | "CUSTOM"; label: string; amount: number; currency: string; note: string; startDate: string | null; endDate: string | null }[];
  /** Lines with no flight, stay or transport record: links to keep, as to-do notes. */
  extras: { title: string; url: string; note: string }[];
};

export type PriceEstimate = { amount: number; currency: string };

const AIRLINE_NAMES: Record<string, string> = {
  W6: "Wizz Air", FR: "Ryanair", U2: "easyJet", LY: "El Al", "6H": "Israir", IZ: "Arkia", LH: "Lufthansa", AF: "Air France",
  BA: "British Airways", KL: "KLM", TK: "Turkish Airlines", A3: "Aegean", TP: "TAP Air Portugal", IB: "Iberia", OS: "Austrian",
  LX: "Swiss", AZ: "ITA Airways", VY: "Vueling", FB: "Bulgaria Air", PC: "Pegasus", UA: "United", DL: "Delta", AA: "American",
};

export function optionToTrip(option: PlanOption, brief: TripBrief): TripDraft {
  const travelers = travelerCount(brief);
  const priceOf = (line: PlanLine): PriceEstimate | null => {
    const total = lineTotal(line, travelers);
    return total == null || !line.price ? null : { amount: Math.round(total * 100) / 100, currency: line.price.currency };
  };
  const draft: TripDraft = {
    name: option.title,
    startDate: option.startDate,
    endDate: option.endDate,
    purpose: brief.purpose,
    destinations: option.places.map((place) => ({ ...place })),
    flights: [],
    stays: [],
    transports: [],
    budget: [],
    extras: [],
  };
  for (const line of option.lines) {
    const price = priceOf(line);
    if (line.category === "flight" && line.flightNumber && line.fromAirport && line.toAirport && line.start && line.end) {
      const number = line.flightNumber.replace(/\s+/g, "");
      draft.flights.push({
        airline: AIRLINE_NAMES[number.slice(0, 2)] ?? line.provider,
        flightNumber: number,
        fromAirport: line.fromAirport,
        toAirport: line.toAirport,
        departAt: line.start,
        arriveAt: line.end,
        bookingUrl: line.url,
        price,
        notes: line.why,
      });
    } else if (line.category === "stay" && line.start && line.end) {
      // Two links for the same nights (Booking.com and Airbnb searches) are one stay with two links.
      const name = line.property ?? line.title;
      const same = draft.stays.find((stay) => stay.checkIn === line.start && stay.checkOut === line.end && stay.name === name);
      if (same) {
        if (!same.links.includes(line.url)) same.links.push(line.url);
      } else {
        draft.stays.push({
          name,
          address: line.place ?? null,
          checkIn: line.start,
          checkOut: line.end,
          bookingUrl: line.url,
          links: [line.url],
          price,
          notes: line.why,
        });
      }
    } else if (["car", "train", "transfer"].includes(line.category) && line.start) {
      draft.transports.push({
        mode: line.category === "car" ? "CAR" : line.category === "train" ? "TRAIN" : "OTHER",
        operator: line.provider,
        fromName: line.place ?? line.title,
        toName: line.toPlace ?? null,
        departAt: line.start,
        arriveAt: line.end ?? line.start,
        bookingUrl: line.url,
        price,
        notes: line.why,
      });
    } else {
      draft.extras.push({ title: line.title, url: line.url, note: line.why });
    }
    if (price) {
      draft.budget.push({
        kind: line.category === "flight" ? "FLIGHT" : line.category === "stay" ? "LODGING" : line.category === "car" ? "CAR" : "CUSTOM",
        label: `${line.title} · ${line.provider}`,
        amount: price.amount,
        currency: price.currency,
        note: line.price?.kind === "found" ? "Price found online" : "Estimate",
        startDate: line.start?.slice(0, 10) ?? null,
        endDate: line.end?.slice(0, 10) ?? null,
      });
    }
  }
  return draft;
}

/** Days before the trip that each kind of to-do is due, for the to-dos a planned trip starts with. */
export const PLAN_TASKS = {
  flights: 60,
  stays: 45,
  car: 30,
  extras: 21,
  insurance: 14,
} as const;

/** A run that never finished (the server restarted mid-run) counts as failed after a few minutes. */
export function runIsStale(createdAt: Date, now = Date.now()) {
  return now - createdAt.getTime() > 6 * 60_000;
}

function isBookingUrl(url: string) {
  try {
    return /(^|\.)booking\.com$/.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/** Is this a Booking.com page for one property (booking.com/hotel/...), rather than a search? */
/** A property's own Booking.com page: /hotel/<country>/<name>.html, maybe with a language (.en-gb.html). */
const BOOKING_PAGE = /^\/hotel\/([a-z]{2})\/([a-z0-9-]+)(?:\.[a-z]{2}(?:-[a-z]{2})?)?\.html$/i;

export function isBookingPropertyPage(url: string) {
  return isBookingUrl(url) && BOOKING_PAGE.test(new URL(url).pathname);
}

/** A property's Booking.com page, in the site's default language, with the stay's dates and group filled in. */
export function bookingPropertyUrl(pageUrl: string, checkIn: string, checkOut: string, adults: number, childAges: number[]) {
  const match = new URL(pageUrl).pathname.match(BOOKING_PAGE);
  if (!match) return pageUrl;
  const search = new URL(bookingSearchUrl("x", checkIn, checkOut, adults, childAges)).searchParams;
  search.delete("ss");
  return `https://www.booking.com/hotel/${match[1].toLowerCase()}/${match[2].toLowerCase()}.html?${search.toString()}`;
}

const nameWords = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !["hotel", "the", "and", "residence", "apartments", "chalet", "resort", "spa"].includes(word));

/**
 * The search result that is this property's own Booking.com page, or null. It must be a property page
 * whose title or address names the property (most of its distinctive words), so a page for another
 * hotel in the same town isn't taken for it.
 */
export function pickBookingPage(results: { url?: string; title?: string }[], property: string) {
  const wanted = nameWords(property);
  if (wanted.length === 0) return null;
  for (const result of results) {
    if (!result.url) continue;
    let page: boolean;
    try {
      page = isBookingPropertyPage(result.url);
    } catch {
      continue;
    }
    if (!page) continue;
    const seen = new Set(nameWords(`${result.title ?? ""} ${new URL(result.url).pathname.replace(/[-/.]/g, " ")}`));
    const matched = wanted.filter((word) => seen.has(word)).length;
    if (matched >= Math.ceil(wanted.length * 0.6)) return result.url;
  }
  return null;
}

/**
 * Makes each stay's link open that property: a Booking.com search for its name and place, with the
 * stay's dates and the group filled in, unless the agent found the property's own Booking.com page.
 * The agent's own links are often a search for the whole town, which leaves the traveler guessing.
 */
export function withPropertyLinks(option: PlanOption, brief: TripBrief): PlanOption {
  return {
    ...option,
    lines: option.lines.map((line) => {
      if (line.category !== "stay" || !line.property || !line.start || !line.end) return line;
      if (!/booking/i.test(line.provider) && !isBookingUrl(line.url)) return line;
      const checkIn = line.start.slice(0, 10);
      const checkOut = line.end.slice(0, 10);
      if (isBookingPropertyPage(line.url)) return { ...line, url: bookingPropertyUrl(line.url, checkIn, checkOut, brief.adults, brief.childAges) };
      const search = line.place && !line.property.toLowerCase().includes(line.place.toLowerCase()) ? `${line.property}, ${line.place}` : line.property;
      return { ...line, url: bookingSearchUrl(search, checkIn, checkOut, brief.adults, brief.childAges) };
    }),
  };
}

/* ----------------------------------------------------------------------------------------------------
 * Live progress, read from the plan options while the agent is still writing them.
 * -------------------------------------------------------------------------------------------------- */

export type PlanProgress = {
  /** thinking: weighing options before any output; searching; writing the next plan; fixing one the check sent back. */
  stage: "thinking" | "searching" | "writing" | "fixing";
  /** The latest web searches, newest last. */
  searches: string[];
  /** Each plan saved so far: its tier, title and the kinds of part it has. */
  plans: { tier: string; title: string; parts: LineCategory[]; place?: string }[];
  /** How many plans are coming in all, when known (3 for each place). */
  expected?: number;
};

export const EMPTY_PROGRESS: PlanProgress = { stage: "thinking", searches: [], plans: [] };

/** A saved plan as the waiting screen lists it. */
export function planSummary(option: PlanOption): PlanProgress["plans"][number] {
  return {
    tier: option.tier,
    title: option.title,
    parts: [...new Set(option.lines.map((line) => line.category))],
    ...(option.forPlace ? { place: option.forPlace } : {}),
  };
}

/**
 * The direction of each line of one kind (flights, or transfers), in order: "outbound" if it leaves in the
 * first half of the trip, else "return". One with no time counts by its place among them (first half out).
 */
export function legDirections(option: PlanOption, category: LineCategory = "flight"): ("outbound" | "return")[] {
  const flights = option.lines.filter((line) => line.category === category);
  const start = Date.parse(`${option.startDate.slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${option.endDate.slice(0, 10)}T00:00:00Z`);
  const middle = (start + end) / 2;
  return flights.map((line, index) => {
    const leaves = line.start ? Date.parse(`${line.start.slice(0, 10)}T00:00:00Z`) : NaN;
    if (Number.isNaN(leaves) || Number.isNaN(middle)) return index < flights.length / 2 ? "outbound" : "return";
    return leaves <= middle ? "outbound" : "return";
  });
}
