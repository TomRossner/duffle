import { Droplets, Thermometer } from "lucide-react";
import { WeatherArt } from "@/components/weather-art";
import { weatherLook } from "@/components/weather-mark";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { fetchTypicalWeather } from "@/lib/weather";

/** A temperature kept left-to-right, so a minus sign stays in front of the number in Hebrew too. */
const degrees = (value: number) => `⁦${Math.round(value)}°⁩`;

/** What a stop's dates have usually been like in past years, for a stop the forecast doesn't reach yet. */
export async function TypicalWeather({ lat, lng, start, end }: { lat: number; lng: number; start: Date; end: Date }) {
  const t = await getT("weather");
  const typical = await fetchTypicalWeather(lat, lng, start, end);
  if (!typical) return <p className="text-xs text-muted-foreground">{t("typical.unavailable")}</p>;
  const wetDays = Math.round(typical.wetDays);
  const condition = (await getT("labels")).dynamic(`weather.${typical.condition}`, undefined, typical.condition);
  return (
    <div className="flex items-center gap-2.5">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", weatherLook(typical.condition).panel)}>
        <WeatherArt condition={typical.condition} animate="hover" className="size-6" />
        <span className="sr-only">{condition}</span>
      </span>
      <ul className="flex min-w-0 flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
        <li className="inline-flex items-center gap-1">
          <Thermometer className="size-3.5" aria-hidden />
          {t("typical.temps", { low: degrees(typical.tempMin), high: degrees(typical.tempMax) })}
        </li>
        <li className="inline-flex items-center gap-1">
          <Droplets className="size-3.5" aria-hidden />
          {wetDays > 0 ? t("typical.rainDays", { count: wetDays }) : t("typical.dry")}
        </li>
      </ul>
    </div>
  );
}

/** Holds the line's place while past years are fetched. */
export function TypicalWeatherSkeleton() {
  return (
    <div className="flex items-center gap-2.5" aria-hidden>
      <span className="size-9 shrink-0 animate-pulse rounded-xl bg-secondary" />
      <span className="h-3 w-40 animate-pulse rounded-full bg-secondary" />
    </div>
  );
}
