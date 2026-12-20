"use client";

import { CircleCheck, ExternalLink, Lightbulb } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n/client";
import { markBooked, type BookableKind } from "@/lib/actions/booking";
import { formatDateShort } from "@/lib/dates";
import type { BookingIdea } from "@/lib/booking";
import { formatMoney } from "@/lib/utils";

/**
 * The strip on a flight, stay or transport card while it is only an idea: "Not booked yet", the planner's
 * estimate, a link to book it, and a Booked it button. Booked items show nothing.
 */
export function BookingStatus({
  tripId,
  kind,
  id,
  name,
  idea,
  className,
}: {
  tripId: string;
  kind: BookableKind;
  id: string;
  name: string;
  idea: BookingIdea;
  className?: string;
}) {
  const t = useT("booking");
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  // Hidden as soon as it's marked: the schedule keeps its cards in the browser, so don't wait for the refresh.
  const [booked, setBooked] = useState(false);
  if (idea.status !== "IDEA" || booked) return null;

  const price =
    idea.priceEstimate != null && idea.priceCurrency
      ? t("estimate", { price: formatMoney(idea.priceEstimate, idea.priceCurrency, locale) })
      : null;
  const checked = price && idea.priceCheckedAt ? t("checked", { date: formatDateShort(idea.priceCheckedAt, locale) }) : null;

  return (
    <div className={`mt-2 flex flex-wrap items-center gap-2 text-xs ${className ?? ""}`}>
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-medium text-amber-800 dark:text-amber-300">
        <Lightbulb className="size-3" />
        {t("idea")}
      </span>
      {price ? (
        <span className="text-muted-foreground">
          {price}
          {checked ? ` · ${checked}` : ""}
        </span>
      ) : null}
      {idea.bookingUrl ? (
        <Button
          nativeButton={false}
          size="xs"
          variant="outline"
          render={<a href={idea.bookingUrl} target="_blank" rel="noopener noreferrer" />}
        >
          <ExternalLink />
          {t("book")}
        </Button>
      ) : null}
      <Button
        type="button"
        size="xs"
        variant="secondary"
        disabled={pending}
        aria-label={t("bookedItHint", { name })}
        onClick={() =>
          startTransition(async () => {
            const result = await markBooked(tripId, kind, id);
            if ("error" in result && result.error) {
              setError(result.error);
              return;
            }
            setBooked(true);
            router.refresh();
          })
        }
      >
        <CircleCheck />
        {t("bookedIt")}
      </Button>
      {error ? <span className="text-destructive">{error}</span> : null}
    </div>
  );
}
