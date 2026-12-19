import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { sendDueTaskReminders } from "@/lib/task-reminders";

export const dynamic = "force-dynamic";

/** Whether the request carries `Authorization: Bearer <CRON_SECRET>`. Without a secret set, nothing gets in. */
function authorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Sends due to-do reminders. Called every 15 minutes by a cron job on the server (see deploy/README.md). */
export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const result = await sendDueTaskReminders();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[reminders] Failed:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
