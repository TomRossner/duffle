import Link from "next/link";
import { SeasonArt } from "@/components/season-art";
import { Wordmark } from "@/components/wordmark";
import type { Season } from "@/lib/season";

/** A calm full-page message with a landscape, for "not found" and "something went wrong". */
export function LostPage({
  season,
  eyebrow,
  heading,
  body,
  actions,
}: {
  season: Season;
  eyebrow?: string;
  heading: string;
  body: string;
  actions: React.ReactNode;
}) {
  return (
    <main data-season={season} className="atmo-wash flex min-h-svh w-full flex-col items-center justify-center gap-8 px-4 py-12">
      <Link href="/" aria-label="Packstork">
        <Wordmark />
      </Link>
      <div className="w-full max-w-lg animate-fade-up overflow-hidden rounded-[2rem] bg-card text-center shadow-lift ring-1 ring-foreground/[0.05]">
        <div className="atmo-hero relative isolate h-40">
          <SeasonArt season={season} className="absolute inset-0 -z-10 h-full w-full" />
          {eyebrow ? (
            <p className="absolute inset-x-0 top-8 font-heading text-6xl font-semibold tracking-tight opacity-80">{eyebrow}</p>
          ) : null}
        </div>
        <div className="grid gap-2 px-6 pt-6 pb-8 sm:px-10">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{heading}</h1>
          <p className="text-balance text-muted-foreground">{body}</p>
          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">{actions}</div>
        </div>
      </div>
    </main>
  );
}
