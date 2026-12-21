import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BedDouble, CalendarDays, Eye, MapPin, Plane } from "lucide-react";
import { CountryFlag } from "@/components/country-flag";
import { KindIcon } from "@/components/kind-icon";
import { LanguagePicker } from "@/components/language-picker";
import { SeasonArt } from "@/components/season-art";
import { Wordmark } from "@/components/wordmark";
import { getT } from "@/i18n/server";
import { airportInfo } from "@/lib/airports";
import { dateKey, eachDate, formatDateLong, formatDateRange, formatTime } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { tripSeason } from "@/lib/season";
import { transportName } from "@/lib/transport";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

const TOKEN = /^[A-Za-z0-9_-]{20,}$/;

type Entry = { key: string; at: Date | null; title: string; icon: string; detail?: string };

/**
 * The read-only page a trip's admins share with family at home: where the travelers are, how they get there
 * and what each day holds. No money, documents, notes, confirmation numbers, seats, addresses or contacts.
 */
export default async function SharedTripPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN.test(token)) notFound();
  const t = await getT("share");
  const tTransport = await getT("transport");
  const trip = await prisma.trip.findUnique({
    where: { shareToken: token },
    select: {
      name: true,
      startDate: true,
      endDate: true,
      countries: true,
      banner: true,
      members: { where: { status: "ACCEPTED" }, select: { user: { select: { name: true } } } },
      destinations: {
        orderBy: [{ startDate: "asc" }, { sortOrder: "asc" }],
        select: {
          id: true,
          name: true,
          lat: true,
          startDate: true,
          endDate: true,
          activities: { where: { startAt: { not: null } }, select: { id: true, title: true, startAt: true, allDay: true } },
        },
      },
      // Family and friends see what is booked, not ideas from the planner.
      stays: { where: { status: "BOOKED" }, orderBy: { checkIn: "asc" }, select: { id: true, name: true, checkIn: true, checkOut: true, destination: { select: { name: true } } } },
      flights: { where: { status: "BOOKED" }, orderBy: { departAt: "asc" }, select: { id: true, airline: true, flightNumber: true, fromAirport: true, toAirport: true, departAt: true, arriveAt: true } },
      transports: {
        where: { status: "BOOKED" },
        orderBy: { departAt: "asc" },
        select: { id: true, mode: true, operator: true, number: true, fromName: true, toName: true, departAt: true, arriveAt: true },
      },
      scheduleItems: { orderBy: { startAt: "asc" }, select: { id: true, title: true, kind: true, startAt: true, allDay: true } },
    },
  });
  if (!trip) notFound();

  const season = tripSeason(trip);
  const travelers = trip.members.map((member) => member.user.name.trim().split(/\s+/)[0]).filter(Boolean);
  const place = (code: string) => {
    const info = airportInfo(code);
    return info ? `${info.city} (${code})` : code;
  };

  const byDay = new Map<string, Entry[]>();
  const add = (day: Date, entry: Entry) => {
    const key = dateKey(day);
    byDay.set(key, [...(byDay.get(key) ?? []), entry]);
  };
  for (const flight of trip.flights) {
    add(flight.departAt, {
      key: `f-${flight.id}`,
      at: flight.departAt,
      icon: "FLIGHT",
      title: t("day.flight", { from: place(flight.fromAirport), to: place(flight.toAirport) }),
      detail: t("day.flightDetail", { number: `${flight.airline} ${flight.flightNumber}`.trim(), arrive: formatTime(flight.arriveAt) }),
    });
  }
  for (const transport of trip.transports) {
    add(transport.departAt, {
      key: `t-${transport.id}`,
      at: transport.departAt,
      icon: `TRANSPORT_${transport.mode}`,
      title: transport.toName
        ? t("day.transport", { name: transportName(transport, tTransport), from: transport.fromName, to: transport.toName })
        : `${transportName(transport, tTransport)} · ${transport.fromName}`,
      detail: t("day.arrives", { arrive: formatTime(transport.arriveAt) }),
    });
  }
  for (const stay of trip.stays) {
    add(stay.checkIn, { key: `in-${stay.id}`, at: null, icon: "STAY", title: t("day.checkIn", { name: stay.name }) });
    add(stay.checkOut, { key: `out-${stay.id}`, at: null, icon: "STAY", title: t("day.checkOut", { name: stay.name }) });
  }
  for (const item of trip.scheduleItems) {
    add(item.startAt, { key: `s-${item.id}`, at: item.allDay ? null : item.startAt, icon: item.kind, title: item.title });
  }
  for (const destination of trip.destinations) {
    for (const activity of destination.activities) {
      if (!activity.startAt) continue;
      add(activity.startAt, { key: `a-${activity.id}`, at: activity.allDay ? null : activity.startAt, icon: "ACTIVITY", title: activity.title });
    }
  }
  // Flights and stays in the order they happen. On the same day a flight comes first: you land, then check in.
  const bookings = [
    ...trip.flights.map((flight) => ({ kind: "flight" as const, day: dateKey(flight.departAt), at: flight.departAt.getTime(), flight })),
    ...trip.stays.map((stay) => ({ kind: "stay" as const, day: dateKey(stay.checkIn), at: stay.checkIn.getTime(), stay })),
  ].sort((a, b) => a.day.localeCompare(b.day) || (a.kind === b.kind ? 0 : a.kind === "flight" ? -1 : 1) || a.at - b.at);

  const days = eachDate(trip.startDate, trip.endDate).map((day) => {
    const key = dateKey(day);
    const entries = (byDay.get(key) ?? []).sort((a, b) => (a.at?.getTime() ?? -1) - (b.at?.getTime() ?? -1));
    const where = trip.destinations.filter((destination) => destination.startDate <= day && destination.endDate >= day).map((d) => d.name);
    return { key, day, entries, where };
  });

  return (
    <main data-season={season} className="atmo-wash min-h-dvh w-full px-4 py-8">
      <div className="mx-auto grid w-full max-w-2xl gap-5">
        <header className="flex items-center justify-between gap-3">
          <Link href="/" aria-label="Packstork">
            <Wordmark />
          </Link>
          <LanguagePicker compact />
        </header>
        <section className="overflow-hidden rounded-[1.75rem] bg-card shadow-lift ring-1 ring-foreground/[0.05]">
          <div className="atmo-hero relative isolate h-28 overflow-hidden">
            <SeasonArt season={season} className="absolute inset-0 -z-10 h-full w-full" />
          </div>
          <div className={cn("relative grid gap-3 p-6 text-center", trip.countries.length > 0 && "-mt-6 pt-0")}>
            {trip.countries.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-1.5" aria-hidden>
                {trip.countries.map((code) => (
                  <CountryFlag key={code} code={code} className="h-8 w-12 rounded-md shadow-soft ring-2 ring-card" />
                ))}
              </div>
            ) : null}
            <h1 className="font-heading text-2xl font-semibold">
              <bdi>{trip.name}</bdi>
            </h1>
            <p className="text-sm text-muted-foreground">{formatDateRange(trip.startDate, trip.endDate, t.locale)}</p>
            {travelers.length > 0 ? (
              <p className="text-sm">{t("travelers", { names: new Intl.ListFormat(t.locale, { type: "conjunction" }).format(travelers) })}</p>
            ) : null}
            <p className="inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Eye className="size-3.5" aria-hidden />
              {t("readOnly")}
            </p>
          </div>
        </section>

        {trip.destinations.length > 0 ? (
          <section className="grid gap-3 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05]">
            <h2 className="flex items-center gap-2 font-heading font-semibold">
              <MapPin className="size-4 text-primary" aria-hidden />
              {t("route")}
            </h2>
            <ol className="grid gap-2">
              {trip.destinations.map((destination, index) => (
                <li key={destination.id} className="flex items-center gap-3 rounded-2xl bg-surface p-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    <bdi>{destination.name}</bdi>
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDateRange(destination.startDate, destination.endDate, t.locale)}</span>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {trip.flights.length + trip.stays.length > 0 ? (
          <section className="grid gap-3 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05]">
            <h2 className="flex items-center gap-2 font-heading font-semibold">
              <Plane className="size-4 text-primary" aria-hidden />
              {t("bookings")}
            </h2>
            <ul className="grid gap-2 text-sm">
              {bookings.map((booking) => {
                if (booking.kind === "flight") {
                  const flight = booking.flight;
                  return (
                    <li key={flight.id} className="flex items-start gap-3 rounded-2xl bg-surface p-3">
                      <KindIcon kind="FLIGHT" className="mt-0.5 size-4 shrink-0 text-sky-600" />
                      <span className="grid gap-0.5">
                        <span className="font-medium">{t("day.flight", { from: place(flight.fromAirport), to: place(flight.toAirport) })}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDateLong(flight.departAt, t.locale)} · {formatTime(flight.departAt)} → {formatTime(flight.arriveAt)} ·{" "}
                          <span dir="ltr">{`${flight.airline} ${flight.flightNumber}`.trim()}</span>
                        </span>
                      </span>
                    </li>
                  );
                }
                const stay = booking.stay;
                return (
                  <li key={stay.id} className="flex items-start gap-3 rounded-2xl bg-surface p-3">
                    <BedDouble className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
                    <span className="grid gap-0.5">
                      <span className="font-medium">
                        <bdi>{stay.name}</bdi>
                        {stay.destination ? <span className="text-muted-foreground"> · <bdi>{stay.destination.name}</bdi></span> : null}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDateRange(stay.checkIn, stay.checkOut, t.locale)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section className="grid gap-3 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05]">
          <h2 className="flex items-center gap-2 font-heading font-semibold">
            <CalendarDays className="size-4 text-primary" aria-hidden />
            {t("days")}
          </h2>
          <ol className="grid gap-3">
            {days.map(({ key, day, entries, where }, index) => (
              <li key={key} className="grid gap-1.5 rounded-2xl bg-surface p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-medium">
                    {t("dayNumber", { number: index + 1 })} · {formatDateLong(day, t.locale)}
                  </span>
                  {where.length > 0 ? <span className="text-xs text-muted-foreground"><bdi>{where.join(" · ")}</bdi></span> : null}
                </div>
                {entries.length > 0 ? (
                  <ul className="grid gap-1 text-sm">
                    {entries.map((entry) => (
                      <li key={entry.key} className="flex items-start gap-2">
                        <span className="w-12 shrink-0 pt-px text-xs tabular-nums text-muted-foreground">{entry.at ? formatTime(entry.at) : ""}</span>
                        <KindIcon kind={entry.icon} className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <span className="grid">
                          <span><bdi>{entry.title}</bdi></span>
                          {entry.detail ? <span className="text-xs text-muted-foreground">{entry.detail}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">{t("free")}</p>
                )}
              </li>
            ))}
          </ol>
        </section>
        <p className="text-center text-xs text-muted-foreground">{t("footer")}</p>
      </div>
    </main>
  );
}
