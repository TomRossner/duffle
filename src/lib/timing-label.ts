import type { Translator } from "@/i18n/translate";
import type { TripTiming } from "@/lib/trip-timing";

/** "In 23 days", "Day 3 of 8", "Ended 2 days ago". */
export function timingLabel(t: Translator<"trips">, timing: TripTiming) {
  if (timing.state === "upcoming") {
    return timing.daysUntil === 1 ? t("timing.tomorrow") : t("timing.inDays", { count: timing.daysUntil });
  }
  if (timing.state === "now") {
    return timing.day === timing.totalDays && timing.totalDays > 1
      ? t("timing.lastDay")
      : t("timing.dayOf", { day: timing.day, total: timing.totalDays });
  }
  return timing.daysSince <= 30 ? t("timing.endedDays", { count: timing.daysSince }) : t("timing.ended");
}
