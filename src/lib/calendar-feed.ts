import { translatorFor } from "@/i18n/server";
import { formatTime } from "@/lib/dates";
import type { IcsEvent } from "@/lib/ics";
import { prisma } from "@/lib/prisma";
import { transportName } from "@/lib/transport";

const appUrl = () => (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
const lines = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join("\n") || null;

/**
 * Everything on this person's trips, as calendar events: each trip as an all-day span, the flights and
 * ground transport they travel on, every stay's check-in and check-out, and the dated plans and activities.
 */
export async function calendarEvents(userId: string, locale: string | null): Promise<IcsEvent[]> {
  const t = translatorFor(locale, "calendar");
  const tTransport = translatorFor(locale, "transport");
  const trips = await prisma.trip.findMany({
    where: { members: { some: { userId, status: "ACCEPTED" } } },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
      // Only what is booked: an idea from the planner is not a calendar event yet.
      flights: { where: { status: "BOOKED", travelers: { some: { userId } } } },
      transports: { where: { status: "BOOKED", travelers: { some: { userId } } } },
      stays: { where: { status: "BOOKED" } },
      scheduleItems: true,
      destinations: { select: { name: true, address: true, activities: { where: { startAt: { not: null } } } } },
    },
  });

  const events: IcsEvent[] = [];
  for (const trip of trips) {
    const url = `${appUrl()}/trips/${trip.id}`;
    const confirmation = (code: string | null) => (code ? t("feed.confirmation", { code }) : null);
    events.push({
      uid: `trip-${trip.id}@duffle`,
      title: trip.name,
      start: trip.startDate,
      end: trip.endDate,
      allDay: true,
      url,
    });
    for (const flight of trip.flights) {
      events.push({
        uid: `flight-${flight.id}@duffle`,
        title: t("feed.flight", { flight: `${flight.airline} ${flight.flightNumber}`, from: flight.fromAirport, to: flight.toAirport }),
        start: flight.departAt,
        // Each end is in its own airport's time, so the flying time gives a true length when it's known.
        end: flight.durationMinutes ? new Date(flight.departAt.getTime() + flight.durationMinutes * 60_000) : flight.arriveAt,
        location: t("feed.airport", { code: flight.fromAirport }),
        description: lines(
          t("feed.arrives", { time: formatTime(flight.arriveAt), place: flight.toAirport }),
          flight.seats ? t("feed.seats", { seats: flight.seats }) : null,
          confirmation(flight.confirmation),
          trip.name,
        ),
        url: `${url}/schedule`,
      });
    }
    for (const transport of trip.transports) {
      events.push({
        uid: `transport-${transport.id}@duffle`,
        title: transport.toName
          ? t("feed.transport", { name: transportName(transport, tTransport), from: transport.fromName, to: transport.toName })
          : transportName(transport, tTransport),
        start: transport.departAt,
        end: transport.arriveAt,
        location: transport.fromName,
        description: lines(
          transport.toName ? t("feed.arrives", { time: formatTime(transport.arriveAt), place: transport.toName }) : null,
          transport.seats ? t("feed.seats", { seats: transport.seats }) : null,
          confirmation(transport.confirmation),
          transport.notes,
          trip.name,
        ),
        url: `${url}/schedule`,
      });
    }
    for (const stay of trip.stays) {
      const description = lines(confirmation(stay.confirmation), stay.notes, trip.name);
      events.push(
        {
          uid: `stay-${stay.id}-in@duffle`,
          title: t("feed.checkIn", { name: stay.name }),
          start: stay.checkIn,
          location: stay.address ?? stay.name,
          description,
          url: `${url}/stays`,
        },
        {
          uid: `stay-${stay.id}-out@duffle`,
          title: t("feed.checkOut", { name: stay.name }),
          start: stay.checkOut,
          location: stay.address ?? stay.name,
          description,
          url: `${url}/stays`,
        },
      );
    }
    for (const item of trip.scheduleItems) {
      events.push({
        uid: `plan-${item.id}@duffle`,
        title: item.title,
        start: item.startAt,
        end: item.endAt,
        allDay: item.allDay,
        location: [item.placeName, item.toPlaceName].filter(Boolean).join(" → ") || null,
        description: lines(item.notes, trip.name),
        url: `${url}/schedule`,
      });
    }
    for (const destination of trip.destinations) {
      for (const activity of destination.activities) {
        if (!activity.startAt) continue;
        events.push({
          uid: `activity-${activity.id}@duffle`,
          title: activity.title,
          start: activity.startAt,
          end: activity.endAt,
          allDay: activity.allDay,
          location: destination.address ?? destination.name,
          description: lines(activity.notes, trip.name),
          url: `${url}/schedule`,
        });
      }
    }
  }
  return events;
}
