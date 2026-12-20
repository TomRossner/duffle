"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { SeasonArt } from "@/components/season-art";
import type { Season } from "@/lib/season";
import { cn } from "@/lib/utils";

/**
 * The trip's banner, in its season's colors. Tall with artwork on the trip's home page, slim on its
 * other sections so the content comes first.
 */
export function TripHero({
  tripId,
  season,
  name,
  dates,
  timing,
  live,
  flags,
  travelers,
  action,
}: {
  tripId: string;
  season: Season;
  name: string;
  dates: string;
  timing: string;
  live: boolean;
  flags: React.ReactNode;
  travelers: { id: string; name: string; imageKey: string | null }[];
  action?: React.ReactNode;
}) {
  const pathname = usePathname();
  const home = pathname === `/trips/${tripId}`;
  const shown = travelers.slice(0, 5);

  return (
    <ViewTransition name={`trip-cover-${tripId}`}>
      <section
        className={cn(
          "atmo-hero relative isolate overflow-hidden rounded-[1.75rem] shadow-soft ring-1 ring-foreground/[0.04]",
          home ? "min-h-56 sm:min-h-64" : "min-h-0",
        )}
      >
        <SeasonArt
          season={season}
          className={cn(
            "absolute inset-0 -z-10 h-full w-full",
            home
              ? "opacity-100"
              : "opacity-50 [mask-image:linear-gradient(to_left,black,transparent_80%)] rtl:[mask-image:linear-gradient(to_right,black,transparent_80%)]",
          )}
          sun={home}
        />
        {/* Keeps the title readable over any scenery: the sky color fades in behind the text. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--atmo-from)_0%,color-mix(in_oklch,var(--atmo-from)_50%,transparent)_35%,transparent_60%)]"
        />
        <div className={cn("relative flex flex-col gap-3 p-5 sm:p-7", home && "min-h-56 justify-between sm:min-h-64")}>
          {/* Phones: the flags and buttons share the top row and the name gets the full width below.
              Wider: the buttons sit beside the flags and the name. */}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2">
            {flags ? <div className="col-start-1 row-start-1 flex">{flags}</div> : null}
            {/* Edit and Share live on the trip home; the other sections keep a slim banner. */}
            {home && action ? <div className="col-start-2 row-start-1 flex items-center gap-2 sm:row-span-2">{action}</div> : null}
            <h1
              className={cn(
                "col-span-2 col-start-1 min-w-0 font-heading font-semibold tracking-tight text-balance break-words [text-shadow:0_1px_2px_var(--atmo-from),0_0_18px_var(--atmo-from)] sm:col-span-1",
                home ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl",
              )}
            >
              <bdi>{name}</bdi>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-foreground shadow-[0_1px_2px_var(--shadow-color-1)]">
              <CalendarDays className="size-4 text-atmo-tint" aria-hidden />
              {dates}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold",
                live ? "bg-cta text-cta-foreground shadow-[0_6px_16px_-8px_var(--cta)]" : "glass text-foreground",
              )}
            >
              {live ? (
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-cta-foreground/70" />
                  <span className="relative inline-flex size-2 rounded-full bg-cta-foreground" />
                </span>
              ) : null}
              {timing}
            </span>
            {home && shown.length > 0 ? (
              <span className="ms-auto flex -space-x-2 rtl:space-x-reverse">
                {shown.map((traveler) => (
                  <Avatar
                    key={traveler.id}
                    name={traveler.name}
                    userId={traveler.id}
                    imageKey={traveler.imageKey}
                    size="md"
                    className="size-9 ring-2 ring-card"
                  />
                ))}
                {travelers.length > shown.length ? (
                  <span className="grid size-9 place-items-center rounded-full bg-card text-xs font-semibold ring-2 ring-card">
                    +{travelers.length - shown.length}
                  </span>
                ) : null}
              </span>
            ) : null}
          </div>
        </div>
      </section>
    </ViewTransition>
  );
}
