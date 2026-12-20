"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { getLocale, getT } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { Prisma } from "@/generated/prisma/client";
import { AssistantOperation, type TripSnapshot } from "@/lib/assistant";
import { runAssistant, type AssistantProgress } from "@/lib/assistant-agent";
import { parseDateTime } from "@/lib/dates";
import { convertToBase } from "@/lib/fx";
import { notifyTrip } from "@/lib/notify";
import { plannerModel } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";

/** Planner and assistant runs one person may start a day: they share PLANNER_DAILY_RUNS. */
function dailyRuns() {
  const value = Number(process.env.PLANNER_DAILY_RUNS);
  return Number.isInteger(value) && value > 0 ? value : 10;
}

const wallClock = (date: Date) => date.toISOString().slice(0, 16);
const dateOnly = (date: Date) => date.toISOString().slice(0, 10);

/** The trip as the assistant reads it. Counts of travelers only: no names or emails go to the model. */
export async function tripSnapshot(tripId: string): Promise<TripSnapshot | null> {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      destinations: { orderBy: [{ startDate: "asc" }, { sortOrder: "asc" }], include: { activities: true } },
      flights: { orderBy: { departAt: "asc" } },
      stays: { orderBy: { checkIn: "asc" } },
      transports: { orderBy: { departAt: "asc" } },
      scheduleItems: { where: { kind: "TRANSFER" }, orderBy: { startAt: "asc" } },
      tasks: { orderBy: { sortOrder: "asc" }, take: 60 },
      _count: { select: { policies: true, members: { where: { status: "ACCEPTED" } } } },
    },
  });
  if (!trip) return null;
  return {
    name: trip.name,
    startDate: dateOnly(trip.startDate),
    endDate: dateOnly(trip.endDate),
    currency: trip.baseCurrency,
    travelers: trip._count.members,
    purpose: trip.purpose,
    destinations: trip.destinations.map((place) => ({ name: place.name, startDate: dateOnly(place.startDate), endDate: dateOnly(place.endDate) })),
    flights: trip.flights.map((flight) => ({
      flightNumber: flight.flightNumber,
      airline: flight.airline,
      fromAirport: flight.fromAirport,
      toAirport: flight.toAirport,
      departAt: wallClock(flight.departAt),
      arriveAt: wallClock(flight.arriveAt),
      booked: flight.status === "BOOKED",
    })),
    stays: trip.stays.map((stay) => ({ name: stay.name, checkIn: wallClock(stay.checkIn), checkOut: wallClock(stay.checkOut), booked: stay.status === "BOOKED" })),
    transports: trip.transports.map((ride) => ({
      mode: ride.mode,
      operator: ride.operator,
      fromName: ride.fromName,
      toName: ride.toName,
      departAt: wallClock(ride.departAt),
      arriveAt: wallClock(ride.arriveAt),
      booked: ride.status === "BOOKED",
    })),
    transfers: trip.scheduleItems.map((item) => ({ title: item.title, startAt: wallClock(item.startAt) })),
    activities: trip.destinations.flatMap((place) =>
      place.activities.map((activity) => ({ title: activity.title, destination: place.name, startAt: activity.startAt ? wallClock(activity.startAt) : null })),
    ),
    tasks: trip.tasks.map((task) => task.title),
    insurancePolicies: trip._count.policies,
  };
}

/** Asks the assistant about a trip: keeps the request, runs the agent after the response. */
export async function askAssistant(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("assistant");
  const { user } = await requireTrip(tripId);
  const locale = await getLocale();
  const request = String(formData.get("request") ?? "").trim().slice(0, 600);
  if (request.length < 3) return { error: t("errors.empty") };
  const since = new Date(Date.now() - 86_400_000);
  if ((await prisma.planRun.count({ where: { userId: user.id, createdAt: { gte: since } } })) >= dailyRuns()) {
    return { error: t("errors.limit", { count: dailyRuns() }) };
  }
  if (await prisma.assistantRequest.findFirst({ where: { tripId, status: "RUNNING", createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } })) {
    return { error: t("errors.busy") };
  }
  const run = await prisma.planRun.create({ data: { userId: user.id, kind: "assistant", model: plannerModel() } });
  const saved = await prisma.assistantRequest.create({ data: { tripId, userId: user.id, runId: run.id, request, locale } });
  after(() => finishAssistant(saved.id, run.id, tripId, request, locale));
  revalidatePath(`/trips/${tripId}/assistant`);
  return { ok: true as const, id: saved.id };
}

async function finishAssistant(requestId: string, runId: string, tripId: string, request: string, locale: Locale) {
  const started = Date.now();
  const snapshot = await tripSnapshot(tripId);
  let latest: AssistantProgress | null = null;
  let saved: AssistantProgress | null = null;
  let saving: Promise<unknown> = Promise.resolve();
  const timer = setInterval(() => {
    if (!latest || latest === saved) return;
    saved = latest;
    const progress = latest;
    saving = saving.then(() => prisma.planRun.update({ where: { id: runId }, data: { progress } }).catch(() => null));
  }, 1500);
  const result = snapshot
    ? await runAssistant(snapshot, request, locale, (progress) => (latest = progress)).finally(() => clearInterval(timer))
    : { proposal: null, toolCalls: 0, inputTokens: 0, outputTokens: 0, error: "Trip not found" };
  clearInterval(timer);
  await saving;
  await prisma.$transaction([
    prisma.planRun.update({
      where: { id: runId },
      data: {
        toolCalls: result.toolCalls,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        ms: Math.max(1, Date.now() - started),
        error: result.error,
        progress: Prisma.DbNull,
      },
    }),
    prisma.assistantRequest.update({
      where: { id: requestId },
      data: result.proposal
        ? { status: "READY", summary: result.proposal.summary, operations: result.proposal.operations }
        : { status: "FAILED", summary: null },
    }),
  ]);
}

const BUDGET_TITLES = { FLIGHT: "flights", LODGING: "stays", CAR: "car", CUSTOM: "extras" } as const;

/**
 * Applies the chosen changes of a proposal, all in one transaction. Everything added is an idea, as the
 * planner adds it. A change can be applied once; the rest stay to apply later.
 */
export async function applyAssistantChanges(requestId: string, indexes: number[]) {
  const t = await getT("assistant");
  const saved = await prisma.assistantRequest.findUnique({ where: { id: requestId } });
  if (!saved) return { error: t("errors.notFound") };
  const { user, trip } = await requireTrip(saved.tripId);
  if (saved.status !== "READY" && saved.status !== "APPLIED") return { error: t("errors.notReady") };
  const operations = AssistantOperation.array().safeParse(saved.operations);
  if (!operations.success) return { error: t("errors.generic") };
  const chosen = [...new Set(indexes)].filter((index) => Number.isInteger(index) && operations.data[index] && !saved.applied.includes(index));
  if (chosen.length === 0) return { error: t("errors.nothingChosen") };

  // Prices into the trip's currency first: rates come from outside, so not inside the transaction.
  const budgetAmounts = new Map<number, number | null>();
  for (const index of chosen) {
    const op = operations.data[index];
    if (op.op !== "addBudgetRow") continue;
    const rate = await convertToBase(op.amount, op.currency, trip.baseCurrency).catch(() => null);
    budgetAmounts.set(index, rate && "amountInBase" in rate ? rate.amountInBase : null);
  }
  const tBudget = await getT("planner");
  const titles: string[] = [];
  const estimate = (price: { amount: number; currency: string } | null) =>
    price ? { priceEstimate: new Prisma.Decimal(price.amount), priceCurrency: price.currency, priceCheckedAt: new Date() } : {};
  const destinations = await prisma.destination.findMany({ where: { tripId: trip.id }, select: { id: true, name: true } });

  try {
    await prisma.$transaction(async (tx) => {
      for (const index of chosen) {
        const op = operations.data[index];
        switch (op.op) {
          case "addStay": {
            await tx.stay.create({
              data: {
                tripId: trip.id,
                name: op.name,
                address: op.place ?? null,
                checkIn: parseDateTime(op.checkIn)!,
                checkOut: parseDateTime(op.checkOut)!,
                notes: op.why,
                links: [op.url],
                status: "IDEA",
                bookingUrl: op.url,
                ...estimate(op.price),
              },
            });
            titles.push(op.name);
            break;
          }
          case "addFlight": {
            await tx.flight.create({
              data: {
                tripId: trip.id,
                airline: op.airline,
                flightNumber: op.flightNumber.replace(/\s+/g, "").toUpperCase(),
                fromAirport: op.fromAirport,
                toAirport: op.toAirport,
                departAt: parseDateTime(op.departAt)!,
                arriveAt: parseDateTime(op.arriveAt)!,
                notes: op.why,
                status: "IDEA",
                bookingUrl: op.url,
                ...estimate(op.price),
                travelers: { create: { userId: user.id } },
              },
            });
            titles.push(`${op.flightNumber} ${op.fromAirport} → ${op.toAirport}`);
            break;
          }
          case "addTransport": {
            await tx.transport.create({
              data: {
                tripId: trip.id,
                mode: op.mode,
                operator: op.operator ?? null,
                fromName: op.fromName,
                toName: op.toName ?? null,
                departAt: parseDateTime(op.departAt)!,
                arriveAt: parseDateTime(op.arriveAt)!,
                notes: op.why,
                status: "IDEA",
                bookingUrl: op.url ?? null,
                ...estimate(op.price),
                travelers: { create: { userId: user.id } },
              },
            });
            titles.push(op.toName ? `${op.fromName} → ${op.toName}` : op.fromName);
            break;
          }
          case "addActivity": {
            const place = destinations.find((destination) => destination.name.toLowerCase() === op.destination.toLowerCase());
            if (!place) throw new Error("destination");
            const startAt = op.date ? parseDateTime(`${op.date}T${op.time ?? "00:00"}`) : null;
            await tx.activity.create({
              data: {
                destinationId: place.id,
                title: op.title,
                tags: [],
                startAt,
                allDay: Boolean(op.date && !op.time),
                notes: [op.why, op.url].filter(Boolean).join("\n"),
              },
            });
            titles.push(op.title);
            break;
          }
          case "addTask": {
            const last = await tx.tripTask.aggregate({ where: { tripId: trip.id }, _max: { sortOrder: true } });
            await tx.tripTask.create({
              data: {
                tripId: trip.id,
                title: op.title,
                note: op.note ?? null,
                daysBefore: op.daysBefore,
                forEveryone: op.forEveryone,
                assigneeId: op.forEveryone ? null : user.id,
                createdById: user.id,
                sortOrder: (last._max.sortOrder ?? -1) + 1,
              },
            });
            titles.push(op.title);
            break;
          }
          case "addBudgetRow": {
            const amount = budgetAmounts.get(index);
            if (amount == null) throw new Error("currency");
            const table =
              (await tx.budgetTable.findFirst({ where: { tripId: trip.id, kind: op.kind, currency: trip.baseCurrency }, orderBy: { sortOrder: "asc" } })) ??
              (await tx.budgetTable.create({
                data: {
                  tripId: trip.id,
                  title: tBudget(`budget.${BUDGET_TITLES[op.kind]}`),
                  kind: op.kind,
                  currency: trip.baseCurrency,
                  sortOrder: ((await tx.budgetTable.aggregate({ where: { tripId: trip.id }, _max: { sortOrder: true } }))._max.sortOrder ?? -1) + 1,
                },
              }));
            const lastRow = await tx.budgetRow.aggregate({ where: { tableId: table.id }, _max: { sortOrder: true } });
            await tx.budgetRow.create({
              data: {
                tableId: table.id,
                label: op.label,
                amount: new Prisma.Decimal(amount.toFixed(2)),
                ...(op.currency !== trip.baseCurrency ? { originalAmount: new Prisma.Decimal(op.amount), originalCurrency: op.currency } : {}),
                note: op.note ?? null,
                sortOrder: (lastRow._max.sortOrder ?? -1) + 1,
              },
            });
            titles.push(op.label);
            break;
          }
        }
      }
      const applied = [...saved.applied, ...chosen].sort((a, b) => a - b);
      await tx.assistantRequest.update({ where: { id: saved.id }, data: { applied, status: "APPLIED" } });
    });
  } catch (error) {
    console.error("[assistant] apply failed:", error instanceof Error ? error.message : error);
    return { error: t("errors.applyFailed") };
  }

  revalidatePath(`/trips/${trip.id}`, "layout");
  await notifyTrip(trip.id, user.id, {
    kind: "ASSISTANT",
    message: "assistantApplied",
    values: { name: user.name ?? "", item: titles.join(", ").slice(0, 160) },
    href: `/trips/${trip.id}/assistant`,
  });
  return { ok: true as const, applied: chosen.length };
}

/** Puts a proposal aside: nothing in the trip changes, and it stays in the list as discarded. */
export async function discardAssistantRequest(requestId: string) {
  const t = await getT("assistant");
  const saved = await prisma.assistantRequest.findUnique({ where: { id: requestId } });
  if (!saved) return { error: t("errors.notFound") };
  await requireTrip(saved.tripId);
  if (saved.status === "RUNNING") return { error: t("errors.notReady") };
  await prisma.assistantRequest.update({ where: { id: saved.id }, data: { status: "DISCARDED" } });
  revalidatePath(`/trips/${saved.tripId}/assistant`);
  return { ok: true as const };
}
