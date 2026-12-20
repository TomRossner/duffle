import { BedDouble, CalendarCheck2, Clock, Plane } from "lucide-react";
import { IconTile } from "@/components/icon-tile";
import { KindIcon } from "@/components/kind-icon";
import { DirectionsButton } from "@/components/place-links";
import { WeatherArt } from "@/components/weather-art";
import { getT } from "@/i18n/server";
import { planColor } from "@/lib/constants";
import { dateKey, formatDateLong, formatTime } from "@/lib/dates";
import { formatMinutes } from "@/lib/flight-lookup";
import type { PlaceTarget } from "@/lib/place-links";
import { prisma } from "@/lib/prisma";
import { transportName } from "@/lib/transport";
import { wallClockNow } from "@/lib/wall-clock";
import { cn } from "@/lib/utils";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

type TodayItem = {
  id: string;
  kind: string;
  title: string;
  where: string | null;
  at: Date;
  end: Date | null;
  allDay: boolean;
  places: { label?: string; place: PlaceTarget }[];
  route?: { from: PlaceTarget; to: PlaceTarget } | null;
};

const point = (name: string | null, lat: number | null, lng: number | null, placeId?: string | null, address?: string | null) =>
  ({ name, lat, lng, placeId, address }) satisfies PlaceTarget;

/**
 * The trip home's first card while the trip is on: today's plans in order with directions, what's next and
 * how soon, where tonight's bed is, and the next flight's countdown to check-in. Times are wall-clock times
 * where each plan happens, so "now" is the traveler's own clock (the time zone their browser reported).
 */
export async function TodayCard({ tripId, userId, day, totalDays }: { tripId: string; userId: string; day: number; totalDays: number }) {
  const t = await getT("today");
  const tTransport = await getT("transport");
  const tLabels = await getT("labels");
  const locale = t.locale;
  const me = await prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } });
  const now = wallClockNow(me?.timeZone);
  const todayKey = dateKey(now);
  const dayStart = new Date(`${todayKey}T00:00:00Z`);
  const dayEnd = new Date(dayStart.getTime() + DAY);

  // Today is about what is booked: an unbooked idea from the planner gets no check-in nudge or "tonight".
  const [destinations, flights, transports, stays, items, weather] = await Promise.all([
    prisma.destination.findMany({
      where: { tripId },
      orderBy: [{ startDate: "asc" }, { sortOrder: "asc" }],
      include: { activities: { where: { startAt: { gte: dayStart, lt: dayEnd } } } },
    }),
    prisma.flight.findMany({
      where: { tripId, status: "BOOKED", departAt: { gte: dayStart, lt: new Date(dayStart.getTime() + 3 * DAY) } },
      orderBy: { departAt: "asc" },
      include: { travelers: { select: { userId: true } } },
    }),
    prisma.transport.findMany({ where: { tripId, status: "BOOKED", departAt: { gte: dayStart, lt: dayEnd } }, orderBy: { departAt: "asc" } }),
    prisma.stay.findMany({ where: { tripId, status: "BOOKED", checkIn: { lt: dayEnd }, checkOut: { gte: dayStart } }, orderBy: { checkIn: "asc" } }),
    prisma.scheduleItem.findMany({ where: { tripId, startAt: { gte: dayStart, lt: dayEnd } }, orderBy: { startAt: "asc" } }),
    prisma.weatherDay.findMany({ where: { destination: { tripId }, date: dayStart }, include: { destination: { select: { id: true } } } }),
  ]);

  const here =
    destinations.find((destination) => dateKey(destination.startDate) <= todayKey && dateKey(destination.endDate) >= todayKey) ?? null;
  const todaysWeather = weather.find((entry) => entry.destination.id === here?.id) ?? weather[0] ?? null;

  const list: TodayItem[] = [
    ...flights
      .filter((flight) => dateKey(flight.departAt) === todayKey)
      .map((flight) => ({
        id: `flight-${flight.id}`,
        kind: "FLIGHT",
        title: `${flight.airline} ${flight.flightNumber}`,
        where: `${flight.fromAirport} → ${flight.toAirport}`,
        at: flight.departAt,
        end: null,
        allDay: false,
        places: [{ label: t("airport", { code: flight.fromAirport }), place: point(t("airport", { code: flight.fromAirport }), flight.fromLat, flight.fromLng) }],
      })),
    ...transports.map((transport) => {
      const from = point(transport.fromName, transport.fromLat, transport.fromLng, transport.fromPlaceId);
      const to = transport.toName ? point(transport.toName, transport.toLat, transport.toLng, transport.toPlaceId) : null;
      return {
        id: `transport-${transport.id}`,
        kind: `TRANSPORT_${transport.mode}`,
        title: transportName(transport, tTransport),
        where: [transport.fromName, transport.toName].filter(Boolean).join(" → "),
        at: transport.departAt,
        end: transport.arriveAt,
        allDay: false,
        places: [{ place: from }],
        route: to ? { from, to } : null,
      };
    }),
    ...stays.flatMap((stay) => {
      const place = point(stay.name, stay.lat, stay.lng, null, stay.address);
      return [
        ...(dateKey(stay.checkIn) === todayKey
          ? [{ id: `in-${stay.id}`, kind: "STAY", title: t("checkIn", { name: stay.name }), where: stay.address, at: stay.checkIn, end: null, allDay: false, places: [{ place }] }]
          : []),
        ...(dateKey(stay.checkOut) === todayKey
          ? [{ id: `out-${stay.id}`, kind: "STAY", title: t("checkOut", { name: stay.name }), where: stay.address, at: stay.checkOut, end: null, allDay: false, places: [{ place }] }]
          : []),
      ];
    }),
    ...items.map((item) => {
      const from = item.placeName ? point(item.placeName, item.lat, item.lng, item.placeId) : null;
      const to = item.toPlaceName ? point(item.toPlaceName, item.toLat, item.toLng, item.toPlaceId) : null;
      return {
        id: `item-${item.id}`,
        kind: item.kind,
        title: item.title,
        where: [item.placeName, item.toPlaceName].filter(Boolean).join(" → ") || null,
        at: item.startAt,
        end: item.endAt,
        allDay: item.allDay,
        places: [...(from ? [{ place: from }] : []), ...(to ? [{ place: to }] : [])],
        route: from && to ? { from, to } : null,
      };
    }),
    ...destinations.flatMap((destination) =>
      destination.activities.map((activity) => ({
        id: `activity-${activity.id}`,
        kind: "ACTIVITY",
        title: activity.title,
        where: destination.name,
        at: activity.startAt!,
        end: activity.endAt,
        allDay: activity.allDay,
        places: [
          {
            place:
              activity.lat != null && activity.lng != null
                ? point(activity.title, activity.lat, activity.lng, activity.placeId)
                : point(destination.name, destination.lat, destination.lng, destination.placeId, destination.address),
          },
        ],
      })),
    ),
  ].sort((a, b) => (a.allDay === b.allDay ? a.at.getTime() - b.at.getTime() : a.allDay ? -1 : 1));

  // What's on now (started, not yet over) and the next thing still to start.
  const isNow = (item: TodayItem) => !item.allDay && item.at <= now && item.end != null && item.end > now;
  const next = list.find((item) => !item.allDay && item.at > now) ?? null;

  // Tonight's bed: the stay whose nights include tonight.
  const tonight =
    stays.find((stay) => dateKey(stay.checkIn) <= todayKey && dateKey(stay.checkOut) > todayKey) ?? null;

  // My next flight in the coming three days, with a nudge about online check-in (usually 24 hours before).
  const myFlight = flights.find((flight) => flight.departAt > now && flight.travelers.some((traveler) => traveler.userId === userId)) ?? null;
  const untilFlight = myFlight ? Math.round((myFlight.departAt.getTime() - now.getTime()) / 60_000) : null;

  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-primary/25 lg:col-span-6">
      <div className="flex flex-wrap items-center gap-3">
        <IconTile tone="tone-emerald" size="sm">
          <CalendarCheck2 />
        </IconTile>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-base font-semibold tracking-tight">{t("title")}</h2>
          <p className="text-sm text-muted-foreground">
            {formatDateLong(now, locale)} · {t("dayOf", { day, total: totalDays })}
            {here ? (
              <>
                {" · "}
                <bdi>{here.name}</bdi>
              </>
            ) : null}
          </p>
        </div>
        {todaysWeather ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-surface py-1 ps-1.5 pe-3 text-sm">
            <WeatherArt condition={todaysWeather.condition} className="size-7" />
            <span>{tLabels.dynamic(`weather.${todaysWeather.condition}`, undefined, todaysWeather.condition)}</span>
            <span dir="ltr" className="font-medium tabular-nums">
              {Math.round(todaysWeather.tempMax)}° / {Math.round(todaysWeather.tempMin)}°
            </span>
          </span>
        ) : null}
      </div>

      {next ? (
        <p className="tone-emerald flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium">
          <Clock className="size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
          <span className="min-w-0">
            {t.rich("next", {
              title: <bdi>{next.title}</bdi>,
              time: formatTime(next.at),
              wait: formatMinutes(Math.max(1, Math.round((next.at.getTime() - now.getTime()) / 60_000)), locale),
            })}
          </span>
        </p>
      ) : null}

      {list.length === 0 ? (
        <p className="rounded-2xl bg-surface p-4 text-sm text-muted-foreground">{t("free")}</p>
      ) : (
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-2">
          {list.map((item) => {
            const over = !item.allDay && (item.end ?? item.at) < now && !isNow(item);
            return (
              <li
                key={item.id}
                className={cn(
                  "flex min-w-0 items-center gap-3 rounded-2xl bg-surface p-3",
                  isNow(item) && "ring-2 ring-primary/40",
                  over && "opacity-60",
                )}
              >
                <IconTile tone={planColor(item.kind) ?? "tone-teal"}>
                  <KindIcon kind={item.kind} />
                </IconTile>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    <bdi>{item.title}</bdi>
                  </p>
                  {item.where ? (
                    <p className="truncate text-sm text-muted-foreground">
                      <bdi>{item.where}</bdi>
                    </p>
                  ) : null}
                </div>
                <div className="shrink-0 text-end text-sm">
                  <p className={cn("font-medium tabular-nums", isNow(item) && "text-primary")}>
                    {item.allDay ? t("allDay") : isNow(item) ? t("now") : formatTime(item.at)}
                  </p>
                  {!item.allDay && item.end ? (
                    <p className="text-muted-foreground tabular-nums">{formatTime(item.end)}</p>
                  ) : null}
                </div>
                <DirectionsButton places={item.places} route={item.route} />
              </li>
            );
          })}
        </ol>
      )}

      {tonight || myFlight ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {tonight ? (
            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-surface p-3">
              <IconTile tone="tone-violet">
                <BedDouble />
              </IconTile>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">{t("tonight")}</p>
                <p className="truncate font-medium">
                  <bdi>{tonight.name}</bdi>
                </p>
                {tonight.address ? (
                  <p className="truncate text-sm text-muted-foreground">
                    <bdi>{tonight.address}</bdi>
                  </p>
                ) : null}
              </div>
              <DirectionsButton places={[{ place: point(tonight.name, tonight.lat, tonight.lng, null, tonight.address) }]} />
            </div>
          ) : null}
          {myFlight && untilFlight != null ? (
            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-surface p-3">
              <IconTile tone="tone-sky">
                <Plane />
              </IconTile>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">{t("nextFlight")}</p>
                <p className="truncate font-medium">
                  <bdi>
                    {myFlight.airline} {myFlight.flightNumber}
                  </bdi>{" "}
                  <span className="text-muted-foreground">
                    {myFlight.fromAirport} → {myFlight.toAirport}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("departsIn", { wait: formatMinutes(untilFlight, locale) })} ·{" "}
                  {untilFlight <= 24 * 60 ? t("checkInOpen") : t("checkInSoon", { wait: formatMinutes(untilFlight - 24 * 60, locale) })}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
