"use client";

import { useEffect, useRef, useState } from "react";
import { SeasonArt } from "@/components/season-art";
import { useT } from "@/i18n/client";
import { tripSeason, type Season } from "@/lib/season";

/**
 * A live cover for a trip being created: it follows the surrounding form's name, dates and countries,
 * and turns to the season the trip will fall in.
 */
export function SeasonPreview() {
  const t = useT("trips");
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ name: string; season: Season | null }>({ name: "", season: null });

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const read = () => {
      const data = new FormData(form);
      const name = String(data.get("name") ?? "").trim();
      const start = String(data.get("startDate") ?? "");
      const end = String(data.get("endDate") ?? "") || start;
      const countries = data.getAll("countries").map(String);
      const season =
        start && end
          ? tripSeason({ startDate: new Date(`${start}T00:00:00Z`), endDate: new Date(`${end}T00:00:00Z`), countries })
          : null;
      setState((current) => (current.name === name && current.season === season ? current : { name, season }));
    };
    read();
    form.addEventListener("input", read);
    form.addEventListener("change", read);
    // Country chips are hidden inputs, which don't fire input events.
    const observer = new MutationObserver(read);
    observer.observe(form, { subtree: true, childList: true, attributes: true, attributeFilter: ["value"] });
    return () => {
      form.removeEventListener("input", read);
      form.removeEventListener("change", read);
      observer.disconnect();
    };
  }, []);

  const season = state.season ?? "spring";
  return (
    <div
      ref={ref}
      data-season={season}
      className="atmo-hero relative isolate h-40 overflow-hidden rounded-3xl shadow-soft ring-1 ring-foreground/[0.04] transition-[background] duration-700 sm:h-44"
      aria-hidden
    >
      <SeasonArt key={season} season={season} className="absolute inset-0 -z-10 h-full w-full animate-fade-in" />
      <div className="flex h-full flex-col justify-between p-5">
        <span className="glass w-fit rounded-full px-3 py-1 text-xs font-semibold text-foreground">
          {state.season ? t(`seasons.${state.season}`) : t("seasons.pickDates")}
        </span>
        <p className="font-heading text-2xl font-semibold tracking-tight break-words">{state.name || t("seasons.untitled")}</p>
      </div>
    </div>
  );
}
