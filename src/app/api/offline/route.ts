import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { offlineSnapshot } from "@/lib/offline-snapshot";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** The signed-in traveler's trips that are on or starting soon, for the offline page (see offline-saver.tsx). */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, locale: true } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(
    { userId: user.id, ...(await offlineSnapshot(user.id, user.locale)) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
