import type { NextRequest } from "next/server";
import { translatorFor } from "@/i18n/server";
import { calendarEvents } from "@/lib/calendar-feed";
import { buildCalendar } from "@/lib/ics";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * A person's trips as an iCalendar feed, for Google, Apple or Outlook Calendar to subscribe to. The secret
 * token in the address is the only key, so it can be reset from the profile page.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/calendar/[token]">) {
  const token = (await ctx.params).token.replace(/\.ics$/i, "");
  if (!/^[A-Za-z0-9_-]{20,}$/.test(token)) return new Response("Not found", { status: 404 });
  const user = await prisma.user.findUnique({ where: { calendarToken: token }, select: { id: true, locale: true } });
  if (!user) return new Response("Not found", { status: 404 });
  const t = translatorFor(user.locale, "calendar");
  const body = buildCalendar({ name: t("feed.name"), events: await calendarEvents(user.id, user.locale) });
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="packstork.ics"',
      "Cache-Control": "private, no-store",
    },
  });
}
