import type { Prisma } from "@/generated/prisma/client";

/**
 * The uploaded files that belong to a trip: its documents (policies' files are among them) and receipts.
 * Read it before deleting the trip, since the records that name the files go with it. Travelers' own
 * documents attached to the trip aren't included: those stay theirs.
 */
export async function tripFileKeys(db: Prisma.TransactionClient, tripId: string) {
  const [documents, receipts] = [
    await db.document.findMany({ where: { tripId }, select: { storageKey: true } }),
    await db.expense.findMany({ where: { tripId, receiptKey: { not: null } }, select: { receiptKey: true } }),
  ];
  return [...documents.map((document) => document.storageKey), ...receipts.flatMap(({ receiptKey }) => receiptKey ?? [])];
}
