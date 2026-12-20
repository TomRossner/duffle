"use server";

import { randomBytes, randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { getT } from "@/i18n/server";
import { parseDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";

/** Which parts of a trip a copy brings along. */
export type CopyParts = { plans: boolean; bookings: boolean; todos: boolean; packing: boolean; budget: boolean };

/**
 * A new trip from an existing one, owned by whoever copies it and moved to a new start date: everything dated
 * shifts by the same number of days. Nothing personal or settled comes along: no other travelers, money
 * spent, documents, confirmation numbers or ticked boxes. The copier lands on the new trip.
 */
export async function copyTrip(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("copy");
  const { user, trip } = await requireTrip(tripId);
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const startDate = parseDate(String(formData.get("startDate") ?? ""));
  if (name.length < 2) return { error: t("errors.name") };
  if (!startDate) return { error: t("errors.date") };
  const parts: CopyParts = {
    plans: formData.get("plans") === "on",
    bookings: formData.get("bookings") === "on",
    todos: formData.get("todos") === "on",
    packing: formData.get("packing") === "on",
    budget: formData.get("budget") === "on",
  };

  const offset = startDate.getTime() - trip.startDate.getTime();
  const shift = (date: Date) => new Date(date.getTime() + offset);
  const shiftOrNull = (date: Date | null) => (date ? shift(date) : null);
  // Repeating plans keep their link to each other in the copy, under new ids.
  const series = new Map<string, string>();
  const seriesFor = (id: string | null) => {
    if (!id) return null;
    if (!series.has(id)) series.set(id, randomUUID());
    return series.get(id)!;
  };

  const source = await prisma.trip.findUniqueOrThrow({
    where: { id: tripId },
    include: {
      destinations: { include: { activities: true } },
      scheduleItems: true,
      stays: true,
      flights: true,
      transports: true,
      tasks: true,
      sharedPackingItems: true,
      budgetTables: { include: { rows: true } },
    },
  });

  const copy = await prisma.$transaction(async (tx) => {
    const created = await tx.trip.create({
      data: {
        name,
        startDate,
        endDate: new Date(startDate.getTime() + (trip.endDate.getTime() - trip.startDate.getTime())),
        baseCurrency: trip.baseCurrency,
        countries: trip.countries,
        coverNote: trip.coverNote,
        banner: trip.banner,
        ownerId: user.id,
        joinToken: randomBytes(24).toString("hex"),
        members: { create: { userId: user.id, role: "ADMIN", status: "ACCEPTED" } },
      },
    });
    const newTripId = created.id;
    const destinationIds = new Map<string, string>();

    if (parts.plans || parts.bookings) {
      // Stays point at destinations, so places come with either.
      for (const destination of source.destinations) {
        const made = await tx.destination.create({
          data: {
            tripId: newTripId,
            name: destination.name,
            placeId: destination.placeId,
            lat: destination.lat,
            lng: destination.lng,
            address: destination.address,
            startDate: shift(destination.startDate),
            endDate: shift(destination.endDate),
            notes: destination.notes,
            sortOrder: destination.sortOrder,
            activities: parts.plans
              ? {
                  create: destination.activities.map((activity) => ({
                    title: activity.title,
                    tags: activity.tags,
                    startAt: shiftOrNull(activity.startAt),
                    endAt: shiftOrNull(activity.endAt),
                    allDay: activity.allDay,
                    seriesId: seriesFor(activity.seriesId),
                    notes: activity.notes,
                    lat: activity.lat,
                    lng: activity.lng,
                    placeId: activity.placeId,
                  })),
                }
              : undefined,
          },
        });
        destinationIds.set(destination.id, made.id);
      }
    }
    if (parts.plans && source.scheduleItems.length > 0) {
      await tx.scheduleItem.createMany({
        data: source.scheduleItems.map((item) => ({
          tripId: newTripId,
          title: item.title,
          kind: item.kind,
          allDay: item.allDay,
          notes: item.notes,
          placeName: item.placeName,
          placeId: item.placeId,
          lat: item.lat,
          lng: item.lng,
          toPlaceName: item.toPlaceName,
          toPlaceId: item.toPlaceId,
          toLat: item.toLat,
          toLng: item.toLng,
          startAt: shift(item.startAt),
          endAt: shiftOrNull(item.endAt),
          seriesId: seriesFor(item.seriesId),
        })),
      });
    }
    if (parts.bookings) {
      // Bookings come without confirmation numbers, seats or costs: the new trip still needs its own.
      for (const stay of source.stays) {
        await tx.stay.create({
          data: {
            tripId: newTripId,
            destinationId: stay.destinationId ? (destinationIds.get(stay.destinationId) ?? null) : null,
            name: stay.name,
            address: stay.address,
            lat: stay.lat,
            lng: stay.lng,
            checkIn: shift(stay.checkIn),
            checkOut: shift(stay.checkOut),
            notes: stay.notes,
            links: stay.links,
            // The new dates aren't booked yet.
            status: "IDEA",
            bookingUrl: stay.bookingUrl,
          },
        });
      }
      for (const flight of source.flights) {
        await tx.flight.create({
          data: {
            tripId: newTripId,
            airline: flight.airline,
            flightNumber: flight.flightNumber,
            fromAirport: flight.fromAirport,
            toAirport: flight.toAirport,
            fromLat: flight.fromLat,
            fromLng: flight.fromLng,
            toLat: flight.toLat,
            toLng: flight.toLng,
            fromTerminal: flight.fromTerminal,
            toTerminal: flight.toTerminal,
            durationMinutes: flight.durationMinutes,
            departAt: shift(flight.departAt),
            arriveAt: shift(flight.arriveAt),
            notes: flight.notes,
            status: "IDEA",
            bookingUrl: flight.bookingUrl,
            travelers: { create: { userId: user.id } },
          },
        });
      }
      for (const transport of source.transports) {
        await tx.transport.create({
          data: {
            tripId: newTripId,
            mode: transport.mode,
            operator: transport.operator,
            number: transport.number,
            fromName: transport.fromName,
            fromPlaceId: transport.fromPlaceId,
            fromLat: transport.fromLat,
            fromLng: transport.fromLng,
            toName: transport.toName,
            toPlaceId: transport.toPlaceId,
            toLat: transport.toLat,
            toLng: transport.toLng,
            notes: transport.notes,
            departAt: shift(transport.departAt),
            arriveAt: shift(transport.arriveAt),
            status: "IDEA",
            bookingUrl: transport.bookingUrl,
            travelers: { create: { userId: user.id } },
          },
        });
      }
    }
    if (parts.todos && source.tasks.length > 0) {
      await tx.tripTask.createMany({
        data: source.tasks.map((task) => ({
          tripId: newTripId,
          title: task.title,
          note: task.note,
          forEveryone: task.forEveryone,
          // A to-do for one person stays with the copier only if it was theirs.
          assigneeId: task.forEveryone ? null : task.assigneeId === user.id ? user.id : null,
          daysBefore: task.daysBefore,
          earlyReminders: task.earlyReminders,
          dayOneNudge: task.dayOneNudge,
          createdById: user.id,
          sortOrder: task.sortOrder,
        })),
      });
    }
    if (parts.packing && source.sharedPackingItems.length > 0) {
      await tx.sharedPackingItem.createMany({
        data: source.sharedPackingItems.map((item) => ({
          tripId: newTripId,
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          sortOrder: item.sortOrder,
        })),
      });
    }
    if (parts.budget) {
      for (const table of source.budgetTables) {
        await tx.budgetTable.create({
          data: {
            tripId: newTripId,
            title: table.title,
            kind: table.kind,
            currency: table.currency,
            sortOrder: table.sortOrder,
            // Shared by everyone on the new trip until someone changes it.
            splitType: "EQUAL",
            rows: {
              create: table.rows.map((row) => ({
                label: row.label,
                amount: row.amount,
                originalAmount: row.originalAmount,
                originalCurrency: row.originalCurrency,
                note: row.note,
                startDate: row.startDate ? shift(row.startDate) : null,
                endDate: row.endDate ? shift(row.endDate) : null,
                sortOrder: row.sortOrder,
              })),
            },
          },
        });
      }
    }
    return created;
  });

  redirect(`/trips/${copy.id}`);
}
