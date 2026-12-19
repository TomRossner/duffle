"use client";

import { Check } from "lucide-react";
import { SeasonArt } from "@/components/season-art";
import { useT } from "@/i18n/client";
import { SEASONS, type Season } from "@/lib/season";

/**
 * Picks the trip's banner: automatic (the season of its dates and places) or one season's scenery
 * and colors. Native radios, so the choice posts as `banner` and arrow keys move between tiles.
 */
export function BannerPicker({
  defaultValue,
  automatic,
}: {
  /** The saved banner, or null when it follows the trip. */
  defaultValue: Season | null;
  /** The season the trip would get on its own, shown on the automatic tile. */
  automatic: Season;
}) {
  const t = useT("trips");
  const options: { value: Season | ""; season: Season; label: string }[] = [
    { value: "", season: automatic, label: t("overview.bannerAuto") },
    ...SEASONS.map((season) => ({ value: season, season, label: t(`overview.bannerSeasons.${season}`) })),
  ];

  return (
    <div role="radiogroup" aria-label={t("overview.banner")} className="grid gap-2">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {options.map((option) => (
          <label key={option.value || "auto"} className="group grid cursor-pointer gap-1.5">
            <input
              type="radio"
              name="banner"
              value={option.value}
              defaultChecked={(defaultValue ?? "") === option.value}
              className="peer sr-only"
            />
            <span
              data-season={option.season}
              className="atmo-hero relative isolate block h-14 overflow-hidden rounded-xl ring-1 ring-foreground/[0.06] transition-[box-shadow,transform] duration-200 group-hover:-translate-y-0.5 peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:ring-4 peer-focus-visible:ring-primary/40 [&_.banner-check]:opacity-0 peer-checked:[&_.banner-check]:opacity-100"
            >
              <SeasonArt season={option.season} animated={false} sun={false} className="absolute inset-0 -z-10 h-full w-full" />
              <span className="banner-check absolute end-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft transition-opacity">
                <Check className="size-3" strokeWidth={3} aria-hidden />
              </span>
            </span>
            <span className="truncate text-center text-xs font-medium text-muted-foreground peer-checked:text-foreground">
              <bdi>{option.label}</bdi>
            </span>
          </label>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {t("overview.bannerHint", { season: t(`overview.bannerSeasons.${automatic}`) })}
      </p>
    </div>
  );
}
