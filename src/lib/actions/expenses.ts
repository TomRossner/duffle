"use server";

import { getT, translatorFor } from "@/i18n/server";
import { revalidatePath } from "next/cache";
import { parseDate } from "@/lib/dates";
import { createExpenseRecord, readExpenseForm, updateExpenseRecord } from "@/lib/expenses";
import { prisma } from "@/lib/prisma";
import { notifyTrip } from "@/lib/notify";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { CURRENCIES } from "@/lib/constants";
import { convertToBase } from "@/lib/fx";
import { documentReaderConfigured } from "@/lib/document-reader";
import { readReceiptFacts } from "@/lib/receipt-reader";
import { deleteObject } from "@/lib/storage";
import { checkUpload, storeImage, uploadErrorText } from "@/lib/uploads";

/** Read a receipt photo or PDF so the expense form can be filled in before saving. */
export async function scanReceipt(tripId: string, formData: FormData) {
  await requireTrip(tripId);
  const t = await getT("receipts");
  const checked = checkUpload(formData.get("file"), { allowPdf: true });
  if (checked.status === "empty") return { status: "error" as const, error: t("errors.chooseFile") };
  if (checked.status === "invalid") return { status: "error" as const, error: await uploadErrorText(checked.error) };
  if (!documentReaderConfigured()) return { status: "unavailable" as const };
  const facts = await readReceiptFacts(new Uint8Array(await checked.file.arrayBuffer()), checked.file.type, t.locale);
  if (!facts) return { status: "error" as const, error: t("errors.readFailed") };
  return { status: "read" as const, facts };
}

/**
 * Saves the receipt sent with an expense form (or removes it), replacing the old file. Returns an error when
 * the upload is unusable, before anything is saved.
 */
async function storeReceipt(tripId: string, formData: FormData) {
  const stored = await storeImage(formData.get("file"), `documents/${tripId}/receipts`, { allowPdf: true });
  if ("error" in stored) return { error: stored.error as string };
  if ("key" in stored) return { receipt: { receiptKey: stored.key, receiptType: stored.mimeType } };
  if (formData.get("removeReceipt") === "1") return { receipt: { receiptKey: null, receiptType: null } };
  return { receipt: null };
}

async function memberIdsFor(tripId: string) {
  const members = await acceptedMembers(tripId);
  return members.map((member) => member.userId);
}

export async function createExpense(tripId: string, phase: "PLANNED" | "ACTUAL", _: unknown, formData: FormData) {
  const { user } = await requireTrip(tripId);
  const parsed = readExpenseForm(formData, tripId, phase, await getT("money"));
  if ("error" in parsed) return parsed;
  const receipt = await storeReceipt(tripId, formData);
  if ("error" in receipt) return receipt;
  const created = await createExpenseRecord({
    ...parsed.draft,
    memberIds: await memberIdsFor(tripId),
  });
  if ("error" in created) {
    if (receipt.receipt?.receiptKey) await deleteObject(receipt.receipt.receiptKey).catch(() => {});
    return created;
  }
  if (receipt.receipt) await prisma.expense.update({ where: { id: created.expense.id }, data: receipt.receipt });
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "EXPENSE",
    message: phase === "ACTUAL" ? "expenseAdded" : "plannedAdded",
    values: { name: user.name ?? "", item: parsed.draft.title },
    href: `/trips/${tripId}/money`,
  });
  return { ok: true };
}

export async function updateExpense(tripId: string, expenseId: string, _: unknown, formData: FormData) {
  const t = await getT("money");
  const { user } = await requireTrip(tripId);
  const existing = await prisma.expense.findFirst({ where: { id: expenseId, tripId } });
  if (!existing) return { error: t("errors.expenseNotFound") };
  const parsed = readExpenseForm(formData, tripId, existing.phase, t);
  if ("error" in parsed) return parsed;
  const receipt = await storeReceipt(tripId, formData);
  if ("error" in receipt) return receipt;
  const updated = await updateExpenseRecord(expenseId, {
    ...parsed.draft,
    memberIds: await memberIdsFor(tripId),
  });
  if ("error" in updated) {
    if (receipt.receipt?.receiptKey) await deleteObject(receipt.receipt.receiptKey).catch(() => {});
    return updated;
  }
  if (receipt.receipt) {
    await prisma.expense.update({ where: { id: expenseId }, data: receipt.receipt });
    if (existing.receiptKey) await deleteObject(existing.receiptKey).catch(() => {});
  }
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "EXPENSE",
    message: "expenseUpdated",
    values: { name: user.name ?? "", item: parsed.draft.title },
    href: `/trips/${tripId}/money`,
  });
  return { ok: true };
}

export async function deleteExpense(tripId: string, expenseId: string) {
  const t = await getT("money");
  const { user } = await requireTrip(tripId);
  const expense = await prisma.expense.findFirst({ where: { id: expenseId, tripId } });
  if (!expense) return { error: t("errors.expenseNotFound") };
  await prisma.expense.delete({ where: { id: expenseId } });
  if (expense.receiptKey) await deleteObject(expense.receiptKey).catch(() => {});
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "EXPENSE",
    message: "expenseRemoved",
    values: { name: user.name ?? "", item: expense.title },
    href: `/trips/${tripId}/money`,
  });
  return { ok: true };
}

export async function markExpensePaid(tripId: string, expenseId: string) {
  const t = await getT("money");
  const { user } = await requireTrip(tripId);
  const expense = await prisma.expense.findFirst({ where: { id: expenseId, tripId } });
  if (!expense) return { error: t("errors.expenseNotFound") };
  if (expense.category === "SETTLEMENT") return { error: t("errors.paymentNotPaid") };
  if (!expense.paid) {
    await prisma.expense.update({ where: { id: expenseId }, data: { paid: true } });
    revalidatePath(`/trips/${tripId}`);
    await notifyTrip(tripId, user.id, {
      kind: "EXPENSE",
      message: "expensePaid",
      values: { name: user.name ?? "", item: expense.title },
      href: `/trips/${tripId}/money`,
    });
  }
  return { ok: true };
}

export async function markExpenseUnpaid(tripId: string, expenseId: string) {
  const t = await getT("money");
  const { user } = await requireTrip(tripId);
  const expense = await prisma.expense.findFirst({ where: { id: expenseId, tripId } });
  if (!expense) return { error: t("errors.expenseNotFound") };
  if (expense.paid) {
    await prisma.expense.update({ where: { id: expenseId }, data: { paid: false } });
    revalidatePath(`/trips/${tripId}`);
    await notifyTrip(tripId, user.id, {
      kind: "EXPENSE",
      message: "expenseUnpaid",
      values: { name: user.name ?? "", item: expense.title },
      href: `/trips/${tripId}/money`,
    });
  }
  return { ok: true };
}

export async function createSettlement(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("money");
  const { user } = await requireTrip(tripId);
  const fromUserId = String(formData.get("fromUserId") ?? "");
  const toUserId = String(formData.get("toUserId") ?? "");
  const amount = Number(formData.get("amount"));
  const currency = String(formData.get("currency") ?? "").toUpperCase();
  const date = parseDate(String(formData.get("date") ?? ""));
  const manualRaw = String(formData.get("manualRate") ?? "").trim();
  const manualRate = manualRaw ? Number(manualRaw) : null;
  const memberIds = await memberIdsFor(tripId);

  if (!memberIds.includes(fromUserId) || !memberIds.includes(toUserId)) {
    return { error: t("errors.twoTravelers") };
  }
  if (fromUserId === toUserId) return { error: t("errors.twoDifferent") };
  if (!Number.isFinite(amount) || amount <= 0) return { error: t("errors.amountPositive") };
  if (!CURRENCIES.includes(currency as (typeof CURRENCIES)[number])) return { error: t("errors.chooseCurrency") };
  if (!date) return { error: t("errors.chooseDate") };

  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) return { error: t("errors.tripNotFound") };
  const converted = await convertToBase(amount, currency, trip.baseCurrency, manualRate);
  if ("error" in converted) return converted;

  const [fromUser, toUser] = await Promise.all([
    prisma.user.findUnique({ where: { id: fromUserId } }),
    prisma.user.findUnique({ where: { id: toUserId } }),
  ]);

  await prisma.expense.create({
    data: {
      tripId,
      phase: "ACTUAL",
      category: "SETTLEMENT",
      title: `${fromUser?.name ?? "Traveler"} paid ${toUser?.name ?? "traveler"}`,
      amount,
      currency,
      fxRate: converted.rate,
      fxDate: parseDate(converted.date) ?? date,
      amountInBase: converted.amountInBase,
      manualRate: manualRate != null && manualRate > 0 && currency !== trip.baseCurrency,
      date,
      paidById: fromUserId,
      splitType: "EXACT",
      shares: {
        create: [{ userId: toUserId, amount }],
      },
    },
  });

  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "EXPENSE",
    message: "settlement",
    values: (locale) => ({
      name: fromUser?.name ?? "",
      to: toUser?.name ?? translatorFor(locale, "notifications")("someoneLower"),
    }),
    href: `/trips/${tripId}/money`,
  });
  return { ok: true };
}
