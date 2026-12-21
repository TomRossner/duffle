"use server";

import { revalidatePath } from "next/cache";
import { getLocale, getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import type { ClothingSlot } from "@/generated/prisma/client";
import { CLOSET_ACTIVITY_TAGS, CLOTHING_SLOTS, CONDITION_TAGS } from "@/lib/constants";
import { readQuantity } from "@/lib/packing-list";
import { prisma } from "@/lib/prisma";
import { deleteFiles } from "@/lib/storage";
import { requireUser } from "@/lib/trip-access";
import { closetReaderConfigured, readClosetItem, type ClosetFacts } from "@/lib/closet-reader";
import { checkUpload, storeImage, uploadErrorText } from "@/lib/uploads";

function readClosetInput(formData: FormData, t: Translator<"closet">) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;
  const slot = String(formData.get("slot") ?? "");
  const quantity = readQuantity(formData.get("quantity"));
  const tempMinRaw = String(formData.get("tempMin") ?? "").trim();
  const tempMaxRaw = String(formData.get("tempMax") ?? "").trim();
  const conditions = formData
    .getAll("conditions")
    .map(String)
    .filter((tag) => CONDITION_TAGS.includes(tag as (typeof CONDITION_TAGS)[number]));
  const goreTex = formData.get("goreTex") === "yes";
  const driFit = formData.get("driFit") === "yes";
  const activities = formData
    .getAll("activities")
    .map(String)
    .filter((tag) => (CLOSET_ACTIVITY_TAGS as readonly string[]).includes(tag));

  if (!name) return { error: t("errors.name") };
  if (!CLOTHING_SLOTS.includes(slot as (typeof CLOTHING_SLOTS)[number])) {
    return { error: t("errors.slot") };
  }
  if (quantity == null) return { error: t("errors.quantity") };
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    return { error: t("errors.imageUrl") };
  }

  const tempMin = tempMinRaw ? Number(tempMinRaw) : null;
  const tempMax = tempMaxRaw ? Number(tempMaxRaw) : null;
  if ((tempMinRaw && !Number.isFinite(tempMin)) || (tempMaxRaw && !Number.isFinite(tempMax))) {
    return { error: t("errors.tempNumbers") };
  }
  if (tempMin != null && tempMax != null && tempMax < tempMin) {
    return { error: t("errors.tempOrder") };
  }

  return {
    name,
    description,
    imageUrl,
    slot: slot as ClothingSlot,
    quantity,
    tempMin,
    tempMax,
    conditions,
    activities,
    goreTex,
    driFit,
  };
}

/** Describe an uploaded clothing photo so the add form can be filled in before saving. */
export async function scanClosetItem(
  formData: FormData,
): Promise<{ status: "read"; facts: ClosetFacts } | { status: "unavailable" } | { status: "error"; error: string }> {
  await requireUser();
  const t = await getT("closet");
  const checked = checkUpload(formData.get("file"));
  if (checked.status === "empty") return { status: "error", error: t("errors.chooseImage") };
  if (checked.status === "invalid") return { status: "error", error: await uploadErrorText(checked.error) };
  if (!closetReaderConfigured()) return { status: "unavailable" };

  const facts = await readClosetItem(
    new Uint8Array(await checked.file.arrayBuffer()),
    checked.file.type,
    await getLocale(),
  );
  if (facts === "not-clothing") {
    return { status: "error", error: t("errors.notClothing") };
  }
  if (!facts) return { status: "error", error: t("errors.readFailed") };
  return { status: "read", facts };
}

export async function createClosetItem(_: unknown, formData: FormData) {
  const user = await requireUser();
  const t = await getT("closet");
  const parsed = readClosetInput(formData, t);
  if ("error" in parsed) return parsed;

  const stored = await storeImage(formData.get("file"), `closet/${user.id}`);
  if ("error" in stored) return stored;

  await prisma.closetItem.create({
    data: {
      userId: user.id,
      name: parsed.name,
      description: parsed.description,
      imageUrl: parsed.imageUrl,
      imageKey: "key" in stored ? stored.key : null,
      slot: parsed.slot,
      quantity: parsed.quantity,
      tempMin: parsed.tempMin,
      tempMax: parsed.tempMax,
      conditions: parsed.conditions,
      activities: parsed.activities,
      goreTex: parsed.goreTex,
      driFit: parsed.driFit,
    },
  });

  revalidatePath("/closet");
  return { ok: true };
}

export async function updateClosetItem(itemId: string, _: unknown, formData: FormData) {
  const user = await requireUser();
  const t = await getT("closet");
  const item = await prisma.closetItem.findFirst({ where: { id: itemId, userId: user.id } });
  if (!item) return { error: t("errors.notFound") };
  const parsed = readClosetInput(formData, t);
  if ("error" in parsed) return parsed;

  const stored = await storeImage(formData.get("file"), `closet/${user.id}`);
  if ("error" in stored) return stored;

  const imageKey = "key" in stored ? stored.key : parsed.imageUrl ? null : item.imageKey;
  const imageUrl = parsed.imageUrl ?? ("key" in stored ? null : item.imageUrl);

  await prisma.closetItem.update({
    where: { id: itemId },
    data: {
      name: parsed.name,
      description: parsed.description,
      imageUrl,
      imageKey,
      slot: parsed.slot,
      quantity: parsed.quantity,
      tempMin: parsed.tempMin,
      tempMax: parsed.tempMax,
      conditions: parsed.conditions,
      activities: parsed.activities,
      goreTex: parsed.goreTex,
      driFit: parsed.driFit,
    },
  });
  if (item.imageKey !== imageKey) await deleteFiles([item.imageKey]);

  revalidatePath("/closet");
  return { ok: true };
}

export async function deleteClosetItem(itemId: string) {
  const user = await requireUser();
  const t = await getT("closet");
  const item = await prisma.closetItem.findFirst({ where: { id: itemId, userId: user.id } });
  if (!item) return { error: t("errors.notFound") };
  await prisma.closetItem.delete({ where: { id: itemId } });
  await deleteFiles([item.imageKey]);
  revalidatePath("/closet");
  return { ok: true };
}
