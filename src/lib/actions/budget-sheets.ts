"use server";

import { getT } from "@/i18n/server";
import { revalidatePath } from "next/cache";
import {
  BUDGET_TABLE_CATEGORY,
  currencyInMatrix,
  tablesFromMatrix,
} from "@/lib/budget-sheet";
import { readWorkbook, type CheckedSplit, type CheckedTable, type ImportSheet } from "@/lib/budget-import";
import { checkSplit, effectiveSplit, splitRow, storedSplit, type BudgetSplit, type SplitProblem } from "@/lib/budget-split";
import { importBudgetWithAgent } from "@/lib/budget-import-agent";
import { CURRENCIES } from "@/lib/constants";
import { formatDate, parseDate } from "@/lib/dates";
import { createExpenseRecord } from "@/lib/expenses";
import { convertToBase } from "@/lib/fx";
import { notifyTrip } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";

function isCurrency(value: string) {
  return (CURRENCIES as readonly string[]).includes(value);
}

/**
 * The split a table or row form sends: `splitType`, a `participant` per traveler sharing,
 * and `shareAmount:<id>` or `sharePercent:<id>` for each of them.
 * EQUAL with every traveler is stored with no shares, so people who join later are included.
 */
function readSplit(
  formData: FormData,
  memberIds: string[],
  { allowExact, typedAmount }: { allowExact: boolean; typedAmount?: number },
): { split: BudgetSplit } | { error: "chooseSplit" | "shareNotMember" | "splitFailed" | SplitProblem } {
  // A trip with one traveler shows no split fields: everyone, evenly.
  if (!formData.has("splitType")) return { split: { type: "EQUAL", shares: [] } };
  const type = String(formData.get("splitType"));
  const allowed = allowExact ? ["EQUAL", "EXACT", "PERCENT"] : ["EQUAL", "PERCENT"];
  if (!allowed.includes(type)) return { error: "chooseSplit" };
  const participantIds = [...new Set(formData.getAll("participant").map(String))];
  if (participantIds.some((id) => !memberIds.includes(id))) return { error: "shareNotMember" };
  if (participantIds.length === 0) return { error: "splitPeople" };
  const split: BudgetSplit = {
    type: type as BudgetSplit["type"],
    shares: participantIds.map((userId) => ({
      userId,
      amount: type === "EXACT" ? Math.round(Number(formData.get(`shareAmount:${userId}`) || 0) * 100) / 100 : null,
      percent: type === "PERCENT" ? Math.round(Number(formData.get(`sharePercent:${userId}`) || 0) * 100) / 100 : null,
    })),
  };
  if (split.shares.some((share) => !Number.isFinite(share.amount ?? 0) || !Number.isFinite(share.percent ?? 0) || (share.amount ?? 0) < 0 || (share.percent ?? 0) < 0)) {
    return { error: "splitFailed" };
  }
  const problem = checkSplit(split, typedAmount);
  if (problem) return { error: problem };
  if (type === "EQUAL" && memberIds.every((id) => participantIds.includes(id))) return { split: { type: "EQUAL", shares: [] } };
  return { split };
}

function shareRows(split: BudgetSplit | CheckedSplit) {
  return split.shares.map((share) => ({ userId: share.userId, amount: share.amount ?? null, percent: share.percent ?? null }));
}

async function nextTableOrder(tripId: string) {
  const latest = await prisma.budgetTable.findFirst({
    where: { tripId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  return (latest?.sortOrder ?? -1) + 1;
}

export async function createBudgetTable(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("money");
  await requireTrip(tripId);
  const trip = await prisma.trip.findUnique({ where: { id: tripId }, select: { baseCurrency: true } });
  if (!trip) return { error: t("errors.tripNotFound") };
  const currency = String(formData.get("currency") ?? trip.baseCurrency).toUpperCase();
  if (!isCurrency(currency)) return { error: t("errors.chooseCurrency") };
  const typedTitle = String(formData.get("title") ?? "").trim();
  const title = (typedTitle || "Budget table").slice(0, 80);
  const memberIds = (await acceptedMembers(tripId)).map((member) => member.userId);
  const read = readSplit(formData, memberIds, { allowExact: false });
  if ("error" in read) return { error: t(`errors.${read.error}`) };

  await prisma.budgetTable.create({
    data: {
      tripId,
      title,
      kind: "CUSTOM",
      currency,
      sortOrder: await nextTableOrder(tripId),
      splitType: read.split.type,
      shares: { create: shareRows(read.split) },
    },
  });
  revalidatePath(`/trips/${tripId}/money`);
  return { ok: true };
}

export async function deleteBudgetTable(tripId: string, tableId: string) {
  const t = await getT("money");
  await requireTrip(tripId);
  const table = await prisma.budgetTable.findFirst({ where: { id: tableId, tripId }, select: { id: true } });
  if (!table) return { error: t("errors.tableNotFound") };
  await prisma.budgetTable.delete({ where: { id: tableId } });
  revalidatePath(`/trips/${tripId}/money`);
  return { ok: true };
}

/** The row's amount in the table's currency, keeping what was typed when it came in another currency. */
async function convertedAmount(amount: number, currency: string, tableCurrency: string) {
  if (currency === tableCurrency) return { amount, originalAmount: null, originalCurrency: null };
  const converted = await convertToBase(amount, currency, tableCurrency);
  if ("error" in converted) return converted;
  return { amount: converted.amountInBase, originalAmount: amount, originalCurrency: currency };
}

async function rowFields(tripId: string, tableCurrency: string, formData: FormData) {
  const t = await getT("money");
  const label = String(formData.get("label") ?? "").trim();
  const amount = Number(formData.get("amount"));
  const currency = String(formData.get("currency") ?? tableCurrency).toUpperCase();
  if (!isCurrency(currency)) return { error: t("errors.chooseCurrency") };
  const startDate = parseDate(String(formData.get("startDate") ?? ""));
  const endDate = parseDate(String(formData.get("endDate") ?? ""));
  const note = String(formData.get("note") ?? "").trim();
  const paidById = String(formData.get("paidById") ?? "");
  if (!label) return { error: t("errors.nameRow") };
  if (!Number.isFinite(amount) || amount <= 0) return { error: t("errors.amountPositive") };
  if (startDate && endDate && endDate < startDate) return { error: t("errors.endBeforeStart") };
  const memberIds = (await acceptedMembers(tripId)).map((member) => member.userId);
  if (paidById && !memberIds.includes(paidById)) return { error: t("errors.choosePayer") };
  // Without its own split a row follows the table's.
  let split: BudgetSplit | null = null;
  if (formData.get("customSplit") === "on") {
    const read = readSplit(formData, memberIds, { allowExact: true, typedAmount: amount });
    if ("error" in read) return { error: t(`errors.${read.error}`) };
    split = read.split;
  }
  const money = await convertedAmount(amount, currency, tableCurrency);
  if ("error" in money) return money;
  return {
    split,
    data: {
      label: label.slice(0, 120),
      ...money,
      note: note ? note.slice(0, 200) : null,
      startDate,
      endDate,
      paidById: paidById || null,
    },
  };
}

export async function addBudgetRow(tripId: string, tableId: string, _: unknown, formData: FormData) {
  const t = await getT("money");
  await requireTrip(tripId);
  const table = await prisma.budgetTable.findFirst({ where: { id: tableId, tripId }, select: { id: true, currency: true } });
  if (!table) return { error: t("errors.tableNotFound") };
  const fields = await rowFields(tripId, table.currency, formData);
  if ("error" in fields) return fields;

  const latest = await prisma.budgetRow.findFirst({
    where: { tableId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  await prisma.budgetRow.create({
    data: {
      tableId,
      ...fields.data,
      sortOrder: (latest?.sortOrder ?? -1) + 1,
      splitType: fields.split?.type ?? null,
      shares: { create: fields.split ? shareRows(fields.split) : [] },
    },
  });
  revalidatePath(`/trips/${tripId}/money`);
  return { ok: true };
}

export async function updateBudgetRow(tripId: string, rowId: string, _: unknown, formData: FormData) {
  const t = await getT("money");
  await requireTrip(tripId);
  const row = await prisma.budgetRow.findFirst({
    where: { id: rowId, table: { tripId } },
    select: { id: true, table: { select: { currency: true } } },
  });
  if (!row) return { error: t("errors.rowNotFound") };
  const fields = await rowFields(tripId, row.table.currency, formData);
  if ("error" in fields) return fields;
  await prisma.budgetRow.update({
    where: { id: rowId },
    data: {
      ...fields.data,
      splitType: fields.split?.type ?? null,
      shares: { deleteMany: {}, create: fields.split ? shareRows(fields.split) : [] },
    },
  });
  revalidatePath(`/trips/${tripId}/money`);
  return { ok: true };
}

export async function updateBudgetTable(tripId: string, tableId: string, _: unknown, formData: FormData) {
  const t = await getT("money");
  await requireTrip(tripId);
  const table = await prisma.budgetTable.findFirst({
    where: { id: tableId, tripId },
    select: { id: true, currency: true, rows: { where: { originalCurrency: { not: null } } } },
  });
  if (!table) return { error: t("errors.tableNotFound") };
  const trip = await prisma.trip.findUnique({ where: { id: tripId }, select: { baseCurrency: true } });
  if (!trip) return { error: t("errors.tripNotFound") };
  const currency = String(formData.get("currency") ?? trip.baseCurrency).toUpperCase();
  if (!isCurrency(currency)) return { error: t("errors.chooseCurrency") };
  const typedTitle = String(formData.get("title") ?? "").trim();
  const title = (typedTitle || "Budget table").slice(0, 80);
  const memberIds = (await acceptedMembers(tripId)).map((member) => member.userId);
  const read = readSplit(formData, memberIds, { allowExact: false });
  if ("error" in read) return { error: t(`errors.${read.error}`) };

  // Rows typed in another currency follow the table into its new one. The rest keep their numbers, as before.
  const reconverted = [];
  if (currency !== table.currency) {
    for (const row of table.rows) {
      const money = await convertedAmount(Number(row.originalAmount), row.originalCurrency!, currency);
      if ("error" in money) return money;
      reconverted.push(prisma.budgetRow.update({ where: { id: row.id }, data: money }));
    }
  }
  await prisma.$transaction([
    prisma.budgetTable.update({
      where: { id: tableId },
      data: {
        title,
        currency,
        splitType: read.split.type,
        shares: { deleteMany: {}, create: shareRows(read.split) },
      },
    }),
    ...reconverted,
  ]);
  revalidatePath(`/trips/${tripId}/money`);
  return { ok: true };
}

export async function deleteBudgetRow(tripId: string, rowId: string) {
  const t = await getT("money");
  await requireTrip(tripId);
  const row = await prisma.budgetRow.findFirst({
    where: { id: rowId, table: { tripId } },
    select: { id: true },
  });
  if (!row) return { error: t("errors.rowNotFound") };
  await prisma.budgetRow.delete({ where: { id: rowId } });
  revalidatePath(`/trips/${tripId}/money`);
  return { ok: true };
}

export async function addBudgetRowToPlan(tripId: string, rowId: string) {
  const t = await getT("money");
  const { user } = await requireTrip(tripId);
  const row = await prisma.budgetRow.findFirst({
    where: { id: rowId, table: { tripId } },
    include: { shares: true, table: { include: { shares: true } } },
  });
  if (!row) return { error: t("errors.rowNotFound") };
  if (row.expenseId) return { error: t("errors.alreadyPlanned") };
  const amount = Number(row.amount);
  if (!Number.isFinite(amount) || amount <= 0) return { error: t("errors.amountPositive") };

  const [trip, members] = await Promise.all([
    prisma.trip.findUnique({ where: { id: tripId }, select: { startDate: true } }),
    acceptedMembers(tripId),
  ]);
  if (!trip) return { error: t("errors.tripNotFound") };
  const memberIds = members.map((member) => member.userId);
  // The expense is shared the way the row is: by the row's own split, else the table's.
  const split = effectiveSplit(row.splitType ? storedSplit(row.splitType, row.shares) : null, storedSplit(row.table.splitType, row.table.shares));
  const typedAmount = row.originalAmount == null ? amount : Number(row.originalAmount);
  const parts = splitRow(amount, typedAmount, split, memberIds);
  if ("problem" in parts) return { error: t(`errors.${parts.problem}`) };
  const created = await createExpenseRecord({
    tripId,
    phase: "PLANNED",
    category: BUDGET_TABLE_CATEGORY[row.table.kind],
    title: row.label,
    amount,
    currency: row.table.currency,
    date: row.startDate ?? trip.startDate,
    notes: row.note,
    paidById: user.id,
    splitType: split.type === "EQUAL" ? "EQUAL" : "EXACT",
    participantIds: parts.shares.map((share) => share.userId),
    inputs: parts.shares,
    manualRate: null,
    memberIds,
  });
  if ("error" in created) return created;

  const linked = await prisma.budgetRow.updateMany({
    where: { id: row.id, expenseId: null },
    data: { expenseId: created.expense.id },
  });
  if (linked.count === 0) {
    await prisma.expense.delete({ where: { id: created.expense.id } });
    return { error: t("errors.alreadyPlanned") };
  }

  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "EXPENSE",
    message: "budgetRowAdded",
    values: { name: user.name ?? "", item: row.label },
    href: `/trips/${tripId}/money`,
  });
  return { ok: true };
}

export async function importBudgetWorkbook(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("money");
  const { user } = await requireTrip(tripId);
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    select: { baseCurrency: true, startDate: true, endDate: true },
  });
  if (!trip) return { error: t("errors.tripNotFound") };
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: t("errors.chooseFile") };
  if (file.size > 2_000_000) return { error: t("errors.fileTooLarge") };
  const name = file.name.toLowerCase();
  if (!name.endsWith(".xlsx") && !name.endsWith(".xls")) return { error: t("errors.fileType") };

  let matrices: ImportSheet[];
  try {
    matrices = readWorkbook(new Uint8Array(await file.arrayBuffer()));
  } catch {
    return { error: t("errors.fileUnreadable") };
  }

  // The agent reads the workbook first; the box reader covers a gateway that is off or fails.
  const members = await acceptedMembers(tripId);
  const fromAgent = await importBudgetWithAgent(matrices, {
    baseCurrency: trip.baseCurrency,
    tripStart: formatDate(trip.startDate),
    tripEnd: formatDate(trip.endDate),
    travelers: members.map((member) => ({ id: member.userId, name: member.user.name ?? member.user.email })),
  });

  const year = trip.startDate.getUTCFullYear();
  const imported: CheckedTable[] =
    fromAgent ??
    matrices.flatMap((sheet) =>
      tablesFromMatrix(sheet.matrix, year, sheet.name).map((table) => {
        const currency = currencyInMatrix(sheet.matrix) ?? trip.baseCurrency;
        return {
          ...table,
          currency: isCurrency(currency) ? currency : trip.baseCurrency,
          split: null,
          rows: table.rows.map((row) => ({ ...row, paidById: null, split: null })),
        };
      }),
    );
  if (imported.length === 0) return { error: t("errors.noTables") };

  let sortOrder = await nextTableOrder(tripId);
  await prisma.$transaction(
    imported.map((table) => {
      const order = sortOrder;
      sortOrder += 1;
      return prisma.budgetTable.create({
        data: {
          tripId,
          title: table.title,
          kind: table.kind,
          currency: table.currency,
          sortOrder: order,
          splitType: table.split?.type ?? "EQUAL",
          shares: { create: table.split ? shareRows(table.split) : [] },
          rows: {
            create: table.rows.map((row, index) => ({
              label: row.label,
              amount: row.amount,
              note: row.note,
              startDate: row.startDate,
              endDate: row.endDate,
              paidById: row.paidById,
              sortOrder: index,
              splitType: row.split?.type ?? null,
              shares: { create: row.split ? shareRows(row.split) : [] },
            })),
          },
        },
      });
    }),
  );

  revalidatePath(`/trips/${tripId}/money`);
  await notifyTrip(tripId, user.id, {
    kind: "EXPENSE",
    message: "budgetImported",
    values: { name: user.name ?? "", count: imported.length },
    href: `/trips/${tripId}/money`,
  });
  return { ok: true, count: imported.length };
}
