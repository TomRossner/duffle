"use client";

import { useEffect } from "react";
import { saveTimeZone } from "@/lib/actions/tasks";

/** Keeps the account's time zone in step with this browser's, so to-do reminders arrive in the morning. */
export function TimeZoneSync({ saved }: { saved: string | null }) {
  useEffect(() => {
    const current = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (current && current !== saved) void saveTimeZone(current);
  }, [saved]);
  return null;
}
