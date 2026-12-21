import type { Prisma, User } from "@/generated/prisma/client";
import { pickSuccessor } from "@/lib/account-departure";
import { tripFileKeys } from "@/lib/trip-files";

/**
 * What a deleted account that shared costs keeps: nothing personal. Every column of User has to be here (or
 * named in the Omit), so a new one doesn't compile until someone decides what deleting an account does to it.
 */
const ERASED = {
  name: "Deleted traveler",
  passwordHash: null,
  imageKey: null,
  gender: null,
  birthDate: null,
  phone: null,
  country: null,
  address: null,
  city: null,
  postalCode: null,
  locale: null,
  timeZone: null,
  passportCountries: [],
  paypalMe: null,
  bit: null,
  paybox: null,
  hiddenPaymentOptions: [],
  calendarToken: null,
  emailVerified: null,
} satisfies Omit<User, "id" | "email" | "sessionVersion" | "createdAt" | "updatedAt">;

async function handOffTrip(tx: Prisma.TransactionClient, tripId: string, userId: string, successorId: string) {
  await tx.trip.update({ where: { id: tripId }, data: { ownerId: successorId } });
  await tx.tripMember.updateMany({
    where: { tripId, userId: successorId },
    data: { role: "ADMIN", status: "ACCEPTED" },
  });
  await tx.document.updateMany({ where: { tripId, userId }, data: { userId: successorId } });
  await tx.insurancePolicy.updateMany({ where: { tripId, userId }, data: { userId: successorId } });
}

/** Hands each trip this person owns to another traveler, or deletes it if there is none. Returns the deleted trips' files. */
export async function releaseOwnedTrips(tx: Prisma.TransactionClient, userId: string) {
  const files: string[] = [];
  const owned = await tx.trip.findMany({ where: { ownerId: userId }, select: { id: true } });
  for (const trip of owned) {
    const others = await tx.tripMember.findMany({
      where: { tripId: trip.id, userId: { not: userId }, status: "ACCEPTED" },
      select: { id: true, userId: true, role: true },
    });
    const successor = pickSuccessor(others);
    if (!successor) {
      files.push(...(await tripFileKeys(tx, trip.id)));
      await tx.trip.delete({ where: { id: trip.id } });
      continue;
    }
    await handOffTrip(tx, trip.id, userId, successor.userId);
  }
  return files;
}

async function reassignRemainingRecords(tx: Prisma.TransactionClient, userId: string) {
  const documents = await tx.document.findMany({ where: { userId }, select: { id: true, tripId: true } });
  for (const document of documents) {
    const trip = await tx.trip.findUnique({ where: { id: document.tripId }, select: { ownerId: true } });
    if (trip && trip.ownerId !== userId) {
      await tx.document.update({ where: { id: document.id }, data: { userId: trip.ownerId } });
    }
  }

  const policies = await tx.insurancePolicy.findMany({ where: { userId }, select: { id: true, tripId: true } });
  for (const policy of policies) {
    const trip = await tx.trip.findUnique({ where: { id: policy.tripId }, select: { ownerId: true } });
    if (trip && trip.ownerId !== userId) {
      await tx.insurancePolicy.update({ where: { id: policy.id }, data: { userId: trip.ownerId } });
    }
  }
}

/** The files only this person's own records point to: their documents, closet photos and profile photo. */
async function privateFileKeys(tx: Prisma.TransactionClient, userId: string) {
  const user = await tx.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      imageKey: true,
      personalDocuments: { select: { storageKey: true } },
      closetItems: { select: { imageKey: true } },
    },
  });
  return [
    user.imageKey,
    ...user.personalDocuments.map((document) => document.storageKey),
    ...user.closetItems.map((item) => item.imageKey),
  ].filter((key): key is string => Boolean(key));
}

async function wipePrivateRows(tx: Prisma.TransactionClient, userId: string) {
  await tx.personalDocument.deleteMany({ where: { userId } });
  await tx.packingChoice.deleteMany({ where: { userId } });
  await tx.luggage.deleteMany({ where: { userId } });
  await tx.tripTaskCheck.deleteMany({ where: { userId } });
  await tx.tripTask.updateMany({ where: { assigneeId: userId }, data: { assigneeId: null } });
  await tx.closetItem.deleteMany({ where: { userId } });
  await tx.pushSubscription.deleteMany({ where: { userId } });
  // Notices they caused say their name in other travelers' bells, so those go too.
  await tx.notification.deleteMany({ where: { OR: [{ userId }, { actorId: userId }] } });
  await tx.assistantRequest.deleteMany({ where: { userId } });
  await tx.tripPlan.deleteMany({ where: { ownerId: userId } });
  await tx.planRun.deleteMany({ where: { userId } });
  await tx.authToken.deleteMany({ where: { userId } });
}

/**
 * Deletes an account. One that shared costs keeps an empty "Deleted traveler" record, so the group's balances
 * still add up. Returns the uploaded files to delete once the transaction is through.
 */
export async function deleteOrAnonymizeUser(tx: Prisma.TransactionClient, userId: string) {
  const { email } = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { email: true } });
  const files = await privateFileKeys(tx, userId);
  files.push(...(await releaseOwnedTrips(tx, userId)));
  await reassignRemainingRecords(tx, userId);
  await wipePrivateRows(tx, userId);
  await tx.tripInvite.deleteMany({ where: { email } });

  const financial = await tx.expense.count({
    where: { OR: [{ paidById: userId }, { shares: { some: { userId } } }] },
  });
  if (financial > 0) {
    await tx.user.update({
      where: { id: userId },
      data: {
        email: `deleted-${userId}@users.invalid`,
        ...ERASED,
        sessionVersion: { increment: 1 },
      },
    });
    return files;
  }

  await tx.user.delete({ where: { id: userId } });
  return files;
}
