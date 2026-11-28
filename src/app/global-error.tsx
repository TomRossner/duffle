"use client";

import "./globals.css";
import { SeasonArt } from "@/components/season-art";
import { seasonToday } from "@/lib/season";

// Shown when the root layout itself fails, so it can't rely on the app's translations or fonts.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const season = seasonToday();
  return (
    <html lang="en">
      <body data-season={season} className="atmo-wash flex min-h-svh w-full flex-col items-center justify-center px-4 py-12 font-sans">
        <div className="w-full max-w-lg overflow-hidden rounded-[2rem] bg-card text-center shadow-lift">
          <div className="atmo-hero relative isolate h-36">
            <SeasonArt season={season} className="absolute inset-0 -z-10 h-full w-full" />
          </div>
          <div className="grid gap-2 px-6 pt-6 pb-8">
            <h1 className="text-2xl font-semibold tracking-tight">Something went wrong.</h1>
            <p className="text-muted-foreground">The page could not be loaded. Try it again.</p>
            <button
              type="button"
              onClick={() => reset()}
              className="mx-auto mt-4 h-11 rounded-full bg-primary px-6 font-medium text-primary-foreground"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
