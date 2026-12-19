"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";

/** Turns the read-only family link on, or gives it a new address so the old one stops working. Admins only. */
export async function resetShareLink(tripId: string) {
  const t = await getT("share");
  const { membership } = await requireTrip(tripId);
  if (membership.role !== "ADMIN") return { error: t("errors.admin") };
  await prisma.trip.update({ where: { id: tripId }, data: { shareToken: randomBytes(24).toString("base64url") } });
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true };
}

export async function turnOffShareLink(tripId: string) {
  const t = await getT("share");
  const { membership } = await requireTrip(tripId);
  if (membership.role !== "ADMIN") return { error: t("errors.admin") };
  await prisma.trip.update({ where: { id: tripId }, data: { shareToken: null } });
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true };
}
