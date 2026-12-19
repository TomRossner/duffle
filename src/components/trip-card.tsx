import { ViewTransition } from "react";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { FlagStack } from "@/components/country-flag";
import { SeasonArt } from "@/components/season-art";
import type { Season } from "@/lib/season";
import { cn } from "@/lib/utils";

/** A trip on the Trips page: a seasonal cover with its name, dates, countdown and travelers. */
export function TripCard({
  id,
  name,
  season,
  dates,
  timing,
  live,
  past,
  flags,
  flagsLabel,
  note,
  travelers,
  travelerCount,
  index,
}: {
  id: string;
  name: string;
  season: Season;
  dates: string;
  timing: string;
  live: boolean;
  past: boolean;
  flags: string[];
  flagsLabel: string;
  note?: string | null;
  travelers: { id: string; name: string; imageKey: string | null }[];
  travelerCount: string;
  index: number;
}) {
  return (
    <Link
      href={`/trips/${id}`}
      style={{ "--i": index } as React.CSSProperties}
      className="group lift stagger flex animate-fade-up flex-col overflow-hidden rounded-[1.75rem] bg-card shadow-soft ring-1 ring-foreground/[0.05] outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
    >
      <ViewTransition name={`trip-cover-${id}`}>
        <div data-season={season} className={cn("atmo-hero relative isolate h-36 overflow-hidden", past && "saturate-[0.6]")}>
          <SeasonArt
            season={season}
            animated={false}
            className="absolute inset-0 -z-10 h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="flex items-start justify-between gap-2 p-4">
            {flags.length > 0 ? <FlagStack codes={flags} label={flagsLabel} size="sm" /> : <span />}
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                live ? "bg-cta text-cta-foreground" : "glass text-foreground",
              )}
            >
              {live ? <span className="size-1.5 animate-pulse rounded-full bg-cta-foreground" aria-hidden /> : null}
              {timing}
            </span>
          </div>
        </div>
      </ViewTransition>
      <div className="flex flex-1 flex-col gap-2 p-4 pt-3.5">
        <h3 className="font-heading text-lg leading-snug font-semibold tracking-tight break-words"><bdi>{name}</bdi></h3>
        <p className="text-sm text-muted-foreground">{dates}</p>
        {note ? <p className="line-clamp-2 text-sm text-pretty text-foreground/75"><bdi>{note}</bdi></p> : null}
        <div className="mt-auto flex items-center gap-2 pt-2">
          <span className="flex -space-x-1.5 rtl:space-x-reverse">
            {travelers.map((traveler) => (
              <Avatar
                key={traveler.id}
                name={traveler.name}
                userId={traveler.id}
                imageKey={traveler.imageKey}
                size="sm"
                className="size-7 ring-2 ring-card"
              />
            ))}
          </span>
          <span className="text-xs text-muted-foreground">{travelerCount}</span>
        </div>
      </div>
    </Link>
  );
}
