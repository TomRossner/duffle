import { NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { getLocale } from "@/i18n/server";
import { auth } from "@/lib/auth";
import { claimPendingInvites } from "@/lib/invites";
import { guessTexts, pickText } from "@/lib/notice-texts";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await claimPendingInvites(session.user.id);

  const rows = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  // Older notices were stored in one language. Work out each one's message once and keep every language;
  // one that can't be worked out keeps its text, marked with an empty object so it isn't tried again.
  for (const row of rows) {
    if (row.texts != null) continue;
    row.texts = guessTexts({ title: row.title, body: row.body }) ?? {};
    // Saving is only a shortcut for next time, so a failure must not keep the bell from opening.
    await prisma.notification
      .update({ where: { id: row.id }, data: { texts: row.texts as Prisma.InputJsonValue } })
      .catch(() => undefined);
  }

  const locale = await getLocale();
  const notifications = rows.map(({ texts, ...row }) => ({ ...row, ...pickText(texts, locale, row) }));
  const unread = notifications.filter((item) => !item.readAt).length;
  return NextResponse.json(
    { notifications, unread },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.notification.updateMany({
    where: { userId: session.user.id, readAt: null },
    data: { readAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
