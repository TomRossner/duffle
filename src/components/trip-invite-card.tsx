import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { CountryFlag } from "@/components/country-flag";
import { SeasonArt } from "@/components/season-art";
import { Wordmark } from "@/components/wordmark";
import type { Translator } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import { countryList } from "@/lib/account-details";
import { eachDate, formatDateRange } from "@/lib/dates";
import { seasonToday, tripSeason, type Season } from "@/lib/season";
import { cn } from "@/lib/utils";

const MAX_AVATARS = 5;

type InviteTrip = {
  name: string;
  startDate: Date;
  endDate: Date;
  countries: string[];
  coverNote: string | null;
  banner: string | null;
};

type InviteTraveler = { userId: string; name: string; imageKey: string | null };

/** Full-page shell for the invite and join pages: logo, a centered card and a way back to the trip list. */
export async function InviteShell({ children, season = seasonToday() }: { children: React.ReactNode; season?: Season }) {
  const t = await getT("trips");
  return (
    <main
      data-season={season}
      className="atmo-wash flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-4 py-10"
    >
      <Link href="/" aria-label="Packstork">
        <Wordmark />
      </Link>
      <div className="w-full max-w-md animate-fade-up overflow-hidden rounded-[1.75rem] bg-card shadow-lift ring-1 ring-foreground/[0.05]">
        {children}
      </div>
      <Link href="/trips" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        {t("invitePage.backToTrips")}
      </Link>
    </main>
  );
}

/** Invitation details plus the actions the visitor can take. */
export async function TripInviteCard({
  eyebrow,
  trip,
  travelers,
  children,
}: {
  eyebrow: string;
  trip: InviteTrip;
  travelers: InviteTraveler[];
  children: React.ReactNode;
}) {
  const t = await getT("trips");
  const tCommon = await getT("common");
  const days = eachDate(trip.startDate, trip.endDate).length;
  const shown = travelers.slice(0, MAX_AVATARS);
  const extra = travelers.length - shown.length;
  const season = tripSeason(trip);

  return (
    <InviteShell season={season}>
      <div className="atmo-hero relative isolate h-28 overflow-hidden">
        <SeasonArt season={season} className="absolute inset-0 -z-10 h-full w-full" />
      </div>
      <div className={cn("grid gap-5 p-6", trip.countries.length > 0 && "pt-0")}>
        {/* Pulled up over the scene only so the flags overlap it, never the trip name. */}
        <div className={cn("relative grid gap-3 text-center", trip.countries.length > 0 && "-mt-6")}>
          {trip.countries.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-1.5" aria-hidden>
              {trip.countries.map((code) => (
                <CountryFlag key={code} code={code} className="h-8 w-12 rounded-md shadow-soft ring-2 ring-card" />
              ))}
            </div>
          ) : null}
          <div className="grid gap-1">
            <p className="text-sm text-muted-foreground">{eyebrow}</p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight break-words"><bdi>{trip.name}</bdi></h1>
            {trip.coverNote ? <p className="text-sm text-muted-foreground">{trip.coverNote}</p> : null}
          </div>
        </div>

        <ul className="grid gap-2.5 rounded-2xl bg-surface p-4 text-sm">
          <li className="flex items-center gap-2.5">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
            <span>
              {formatDateRange(trip.startDate, trip.endDate, t.locale)}
              <span className="text-muted-foreground">
                {" "}
                · {tCommon("days", { count: days })}
              </span>
            </span>
          </li>
          {trip.countries.length > 0 ? (
            <li className="flex items-center gap-2.5">
              <MapPin className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0">{countryList(trip.countries, t.locale)}</span>
            </li>
          ) : null}
          {travelers.length > 0 ? (
            <li className="flex items-center gap-2.5">
              <Users className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex shrink-0 items-center">
                {shown.map((traveler) => (
                  <Avatar
                    key={traveler.userId}
                    name={traveler.name}
                    userId={traveler.userId}
                    imageKey={traveler.imageKey}
                    className="-ms-1.5 ring-2 ring-surface first:ms-0"
                  />
                ))}
              </span>
              <span className="min-w-0 truncate text-muted-foreground">
                {travelerSummary(shown.map((traveler) => traveler.name), extra, t)}
              </span>
            </li>
          ) : null}
        </ul>

        {children}
      </div>
    </InviteShell>
  );
}

function travelerSummary(names: string[], extra: number, t: Translator<"trips">) {
  const first = names[0]?.split(/\s+/)[0] ?? "";
  const others = names.length - 1 + extra;
  if (others <= 0) return first;
  return t("invitePage.andOthers", { name: first, count: others });
}
