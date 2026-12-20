import { translatorFor } from "@/i18n/server";
import { dirOf, isLocale, DEFAULT_LOCALE } from "@/i18n/config";
import { dateKey, formatDateLong, formatDateRange, formatTime } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { transportName } from "@/lib/transport";

/** Trips are kept on the device from this many days before they start until they end. */
export const OFFLINE_DAYS_AHEAD = 14;
const DAY = 86_400_000;

type Entry = { time: string; title: string; detail: string | null; lines: string[] };

/**
 * What the offline page shows of each trip that is on or about to start: its days with every plan already
 * put into words in the traveler's language, the stays, and the documents to open. Built on the server so
 * the offline page (plain HTML, no app code) only lays it out.
 */
export async function offlineSnapshot(userId: string, localeRaw: string | null, now = new Date()) {
  const locale = isLocale(localeRaw) ? localeRaw : DEFAULT_LOCALE;
  const t = translatorFor(locale, "offline");
  const tTransport = translatorFor(locale, "transport");
  const tLabels = translatorFor(locale, "labels");
  const today = new Date(`${dateKey(now)}T00:00:00Z`);
  const trips = await prisma.trip.findMany({
    where: {
      members: { some: { userId, status: "ACCEPTED" } },
      endDate: { gte: today },
      startDate: { lte: new Date(today.getTime() + OFFLINE_DAYS_AHEAD * DAY) },
    },
    orderBy: { startDate: "asc" },
    include: {
      members: { where: { status: "ACCEPTED" }, select: { user: { select: { name: true } } } },
      destinations: { orderBy: { startDate: "asc" }, include: { activities: { where: { startAt: { not: null } } } } },
      // The offline copy is what's booked; planner ideas need a connection to book anyway.
      flights: { where: { status: "BOOKED" }, include: { travelers: { select: { user: { select: { name: true } } } } } },
      transports: { where: { status: "BOOKED" }, include: { travelers: { select: { user: { select: { name: true } } } } } },
      stays: { where: { status: "BOOKED" }, orderBy: { checkIn: "asc" } },
      scheduleItems: true,
      documents: { select: { id: true, title: true, storageKey: true, mimeType: true } },
      documentAttachments: {
        where: { personalDocument: { userId } },
        select: { personalDocument: { select: { id: true, title: true, storageKey: true, mimeType: true, documentNumber: true } } },
      },
    },
  });

  return {
    savedAt: now.toISOString(),
    lang: locale,
    dir: dirOf(locale),
    labels: {
      title: t("title"),
      intro: t("intro"),
      saved: t("saved"),
      back: t("back"),
      stays: t("stays"),
      documents: t("documents"),
      travelers: t("travelers"),
      nothing: t("nothing"),
      none: t("none"),
      retry: t("retry"),
    },
    trips: trips.map((trip) => {
      const days = new Map<string, (Entry & { at: number })[]>();
      const add = (at: Date, entry: Entry, allDay = false) => {
        const key = dateKey(at);
        days.set(key, [...(days.get(key) ?? []), { ...entry, at: allDay ? 0 : at.getTime() }]);
      };
      const code = (value: string | null) => (value ? t("confirmation", { code: value }) : null);
      for (const flight of trip.flights) {
        add(flight.departAt, {
          time: formatTime(flight.departAt),
          title: `${flight.airline} ${flight.flightNumber}`,
          detail: `${flight.fromAirport}${flight.fromTerminal ? ` T${flight.fromTerminal}` : ""} → ${flight.toAirport}${flight.toTerminal ? ` T${flight.toTerminal}` : ""} · ${t("arrives", { time: formatTime(flight.arriveAt) })}`,
          lines: [code(flight.confirmation), flight.seats ? t("seats", { seats: flight.seats }) : null, flight.travelers.map((x) => x.user.name).join(", ") || null].filter(
            (line): line is string => Boolean(line),
          ),
        });
      }
      for (const transport of trip.transports) {
        add(transport.departAt, {
          time: formatTime(transport.departAt),
          title: transportName(transport, tTransport),
          detail: `${[transport.fromName, transport.toName].filter(Boolean).join(" → ")} · ${t("arrives", { time: formatTime(transport.arriveAt) })}`,
          lines: [code(transport.confirmation), transport.seats ? t("seats", { seats: transport.seats }) : null, transport.notes].filter(
            (line): line is string => Boolean(line),
          ),
        });
      }
      for (const stay of trip.stays) {
        add(stay.checkIn, { time: formatTime(stay.checkIn), title: t("checkIn", { name: stay.name }), detail: stay.address, lines: [] });
        add(stay.checkOut, { time: formatTime(stay.checkOut), title: t("checkOut", { name: stay.name }), detail: stay.address, lines: [] });
      }
      for (const item of trip.scheduleItems) {
        add(
          item.startAt,
          {
            time: item.allDay ? t("allDay") : `${formatTime(item.startAt)}${item.endAt ? `–${formatTime(item.endAt)}` : ""}`,
            title: item.title,
            detail: [tLabels.dynamic(`planKinds.${item.kind}`, undefined, item.kind), [item.placeName, item.toPlaceName].filter(Boolean).join(" → ")]
              .filter(Boolean)
              .join(" · "),
            lines: item.notes ? [item.notes] : [],
          },
          item.allDay,
        );
      }
      for (const destination of trip.destinations) {
        for (const activity of destination.activities) {
          add(
            activity.startAt!,
            {
              time: activity.allDay ? t("allDay") : `${formatTime(activity.startAt!)}${activity.endAt ? `–${formatTime(activity.endAt)}` : ""}`,
              title: activity.title,
              detail: destination.name,
              lines: activity.notes ? [activity.notes] : [],
            },
            activity.allDay,
          );
        }
      }
      const files = [
        ...trip.documents.map((document) => ({ title: document.title, url: `/api/files/${document.storageKey}`, type: document.mimeType })),
        ...trip.documentAttachments.map(({ personalDocument }) => ({
          title: personalDocument.documentNumber ? `${personalDocument.title} · ${personalDocument.documentNumber}` : personalDocument.title,
          url: `/api/files/${personalDocument.storageKey}`,
          type: personalDocument.mimeType,
        })),
      ];
      return {
        id: trip.id,
        name: trip.name,
        dates: formatDateRange(trip.startDate, trip.endDate, locale),
        travelers: trip.members.map((member) => member.user.name).join(", "),
        stays: trip.stays.map((stay) => ({
          name: stay.name,
          address: stay.address,
          dates: `${formatDateLong(stay.checkIn, locale)} ${formatTime(stay.checkIn)} → ${formatDateLong(stay.checkOut, locale)} ${formatTime(stay.checkOut)}`,
          confirmation: code(stay.confirmation),
          map: stay.lat != null && stay.lng != null ? `geo:${stay.lat},${stay.lng}` : null,
        })),
        days: [...days.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([key, entries]) => ({
            date: formatDateLong(new Date(`${key}T00:00:00Z`), locale),
            entries: entries.sort((a, b) => a.at - b.at).map((entry): Entry => ({ time: entry.time, title: entry.title, detail: entry.detail, lines: entry.lines })),
          })),
        files,
      };
    }),
  };
}

export type OfflineSnapshot = Awaited<ReturnType<typeof offlineSnapshot>>;
