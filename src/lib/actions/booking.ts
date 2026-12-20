"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";

export type BookableKind = "flight" | "stay" | "transport";

/**
 * Marks a planner idea (or a copied booking) as booked. Only an IDEA changes: a booked or cancelled
 * item is left alone, so a second tap does nothing. The confirmation and seats are added in Edit.
 */
export async function markBooked(tripId: string, kind: BookableKind, id: string) {
  const t = await getT("booking");
  await requireTrip(tripId);
  const where = { id, tripId, status: "IDEA" as const };
  const data = { status: "BOOKED" as const };
  const { count } =
    kind === "flight"
      ? await prisma.flight.updateMany({ where, data })
      : kind === "stay"
        ? await prisma.stay.updateMany({ where, data })
        : await prisma.transport.updateMany({ where, data });
  if (count === 0) return { error: t("notFound") };
  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/schedule`);
  revalidatePath(`/trips/${tripId}/stays`);
  return { ok: true as const };
}
