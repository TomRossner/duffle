import { Prisma } from "@/generated/prisma/client";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { renderAll } from "@/lib/notice-texts";
import { prisma } from "@/lib/prisma";

export async function claimPendingInvites(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, emailVerified: true, locale: true },
  });
  const email = user?.emailVerified ? user.email.toLowerCase().trim() : "";
  if (!email || email.endsWith("@users.invalid")) return;

  const invites = await prisma.tripInvite.findMany({
    where: {
      email: { equals: email, mode: "insensitive" },
      status: "PENDING",
      expiresAt: { gt: new Date() },
    },
    include: { trip: { select: { name: true } } },
  });

  for (const invite of invites) {
    const membership = await prisma.tripMember.findUnique({
      where: { tripId_userId: { tripId: invite.tripId, userId } },
      select: { status: true },
    });
    if (membership?.status === "ACCEPTED") continue;
    if (!membership) {
      await prisma.tripMember.create({
        data: { tripId: invite.tripId, userId, role: "MEMBER", status: "INVITED" },
      });
    }

    const href = `/invite/${invite.token}`;
    const existing = await prisma.notification.findFirst({
      where: { userId, kind: "INVITE", href },
      select: { id: true },
    });
    if (existing) continue;

    const texts = renderAll("invited", { trip: invite.trip.name });
    try {
      await prisma.notification.create({
        data: {
          userId,
          tripId: invite.tripId,
          kind: "INVITE",
          ...texts[isLocale(user?.locale) ? user.locale : DEFAULT_LOCALE],
          texts,
          href,
        },
      });
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") throw error;
    }
  }
}
