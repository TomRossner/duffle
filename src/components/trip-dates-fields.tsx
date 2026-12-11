"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { DateRangePicker } from "@/components/date-range-picker";
import { useT } from "@/i18n/client";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysBetween(start: string, end: string) {
  const from = Date.parse(`${start}T00:00:00Z`);
  const to = Date.parse(`${end}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to) || to < from) return null;
  return Math.round((to - from) / DAY_MS);
}

/** The trip's period in one range picker, with the trip's length under it. Submits startDate / endDate. */
export function TripDatesFields({ defaultStart = "", defaultEnd = "" }: { defaultStart?: string; defaultEnd?: string }) {
  const t = useT("trips");
  const tCommon = useT("common");
  const [range, setRange] = useState({ start: defaultStart, end: defaultEnd });
  // A start on its own is a one-day trip, like the picker submits it.
  const nights = range.start ? daysBetween(range.start, range.end || range.start) : null;

  return (
    <div className="grid gap-2">
      <DateRangePicker startName="startDate" endName="endDate" required value={range} onChange={setRange} />
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
        <CalendarDays className="size-3.5 shrink-0" />
        {nights === null
          ? t("dates.pick")
          : nights === 0
            ? t("dates.dayTrip")
            : t("dates.length", {
                days: tCommon("days", { count: nights + 1 }),
                nights: tCommon("nights", { count: nights }),
              })}
      </p>
    </div>
  );
}
