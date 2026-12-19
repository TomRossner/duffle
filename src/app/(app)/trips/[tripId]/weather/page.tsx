import { Suspense } from "react";
import Link from "next/link";
import { CalendarClock, CloudRain, CloudSun, Droplets, MapPin, Thermometer, ThermometerSnowflake, ThermometerSun, Wind } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { RefreshWeather } from "@/components/refresh-weather";
import { TypicalWeather, TypicalWeatherSkeleton } from "@/components/typical-weather";
import { WeatherArt } from "@/components/weather-art";
import { WeatherDayDialog } from "@/components/weather-day-dialog";
import { weatherLook } from "@/components/weather-mark";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { asDateOnly, dayOfWeek, formatDate, formatDateLong, formatDateRange, weekdayNames } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { cn } from "@/lib/utils";
import { TYPICAL_YEARS, WET_DAY_MM } from "@/lib/weather";

/** Warmest and coldest day tags only say something on stops at least this long. */
const EXTREMES_FROM_DAYS = 3;

/** A temperature kept left-to-right, so a minus sign stays in front of the number in Hebrew too. */
const degrees = (value: number) => `⁦${Math.round(value)}°⁩`;

/** The condition seen on most days, for the stop's icon. */
function mostCommon(conditions: string[]) {
  const counts = new Map<string, number>();
  for (const condition of conditions) counts.set(condition, (counts.get(condition) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Mixed";
}

export default async function WeatherPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  await requireTrip(tripId);
  const t = await getT("weather");
  const tLabels = await getT("labels");
  const locale = t.locale;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const weekdays = weekdayNames(locale);
  // The stop's dates are shown above its days, so each day only needs its day and month.
  const dayMonth = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const destinations = await prisma.destination.findMany({
    where: { tripId },
    include: { weatherDays: { orderBy: { date: "asc" } } },
    orderBy: [{ startDate: "asc" }, { endDate: "asc" }, { sortOrder: "asc" }],
  });
  // Only the days each destination covers, in case some were saved before its dates changed.
  for (const destination of destinations) {
    destination.weatherDays = destination.weatherDays.filter(
      (day) => day.date >= destination.startDate && day.date <= destination.endDate,
    );
  }
  const forecast = destinations.filter((destination) => destination.weatherDays.length > 0);
  // Stops still too far ahead share one quiet card instead of an empty card each.
  const waiting = destinations.filter((destination) => destination.weatherDays.length === 0);
  const today = asDateOnly(new Date());

  return (
    <div className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("page.title")}
        description={t("page.intro")}
        actions={destinations.length > 0 ? <RefreshWeather tripId={tripId} /> : null}
      />
      {destinations.length === 0 ? (
        <EmptyState
          icon={CloudSun}
          title={t("emptyTitle")}
          action={
            <Button nativeButton={false} render={<Link href={`/trips/${tripId}/map`} />}>
              <MapPin />
              {t("addDestination")}
            </Button>
          }
        >
          {t("emptyBody")}
        </EmptyState>
      ) : null}

      {forecast.map((destination, index) => {
        const days = destination.weatherDays;
        const low = Math.min(...days.map((day) => day.tempMin));
        const high = Math.max(...days.map((day) => day.tempMax));
        // Judged by the numbers on the tiles: the highest high and the lowest low (the first, on a tie).
        const tagged = days.length >= EXTREMES_FROM_DAYS;
        const warmestId = tagged ? days.find((day) => day.tempMax === high)?.id : undefined;
        const coldestId = tagged ? days.find((day) => day.tempMin === low && day.id !== warmestId)?.id : undefined;
        const wetDays = days.filter((day) => day.precipitation >= WET_DAY_MM).length;
        const usual = mostCommon(days.map((day) => day.condition));
        return (
          <section
            key={destination.id}
            style={{ "--i": index } as React.CSSProperties}
            className="stagger grid animate-fade-up gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5"
          >
            <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", weatherLook(usual).panel)}>
                  <WeatherArt condition={usual} animate="hover" className="size-8" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-semibold tracking-tight break-words"><bdi>{destination.name}</bdi></h3>
                  <p className="text-sm text-muted-foreground">
                    {formatDateRange(destination.startDate, destination.endDate, locale)}
                  </p>
                </div>
              </div>
              <ul className="flex w-full flex-wrap gap-1.5 ps-14 text-xs font-medium sm:w-auto sm:ps-0">
                <li className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">
                  <Thermometer className="size-3.5" aria-hidden />
                  {degrees(low)} – {degrees(high)}
                </li>
                <li className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">
                  <Droplets className="size-3.5" aria-hidden />
                  {wetDays > 0 ? t("page.rainDays", { count: wetDays }) : t("page.dry")}
                </li>
              </ul>
            </header>

            {/* Phones swipe through the days with faded edges; wider screens wrap them, each tile keeping its size. */}
            <ol className="scrollbar-none relative -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)] sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] sm:overflow-visible sm:px-0 sm:[mask-image:none]">
              {days.map((day) => {
                const dayLook = weatherLook(day.condition);
                const condition = tLabels.dynamic(`weather.${day.condition}`, undefined, day.condition);
                return (
                  <li key={day.id} className="flex w-36 shrink-0 snap-start sm:w-auto">
                    <WeatherDayDialog
                      destinationId={destination.id}
                      place={destination.name}
                      dateKey={formatDate(day.date)}
                      dateLabel={formatDateLong(day.date, locale)}
                      summary={{
                        tempMax: day.tempMax,
                        tempMin: day.tempMin,
                        precipitation: day.precipitation,
                        windSpeed: day.windSpeed,
                        condition: day.condition,
                      }}
                      className={cn("grid content-start gap-2 rounded-2xl p-3", dayLook.panel)}
                    >
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="text-sm font-semibold">{weekdays[dayOfWeek(day.date, locale)]}</span>
                      <span className="text-xs whitespace-nowrap opacity-70">{dayMonth.format(day.date)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex min-w-0 items-baseline gap-1 tabular-nums">
                        <span dir="ltr" className="font-heading text-xl font-semibold">{Math.round(day.tempMax)}°</span>
                        <span dir="ltr" className="text-sm opacity-70">{Math.round(day.tempMin)}°</span>
                      </p>
                      {/* Still until the day is hovered or focused, so a long stay doesn't move all at once. */}
                      <WeatherArt condition={day.condition} animate="hover" className="-my-1 size-8 shrink-0" />
                    </div>
                    <span className="sr-only">{condition}</span>
                    {day.id === warmestId || day.id === coldestId ? (
                      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-card/70 px-2 py-0.5 text-[0.6875rem] font-semibold text-foreground">
                        {day.id === warmestId ? (
                          <ThermometerSun className="size-3.5 text-cta" aria-hidden />
                        ) : (
                          <ThermometerSnowflake className="size-3.5 text-sky-600 dark:text-sky-400" aria-hidden />
                        )}
                        {day.id === warmestId ? t("extremes.warmest") : t("extremes.coldest")}
                      </span>
                    ) : null}
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs opacity-80">
                      <span className="inline-flex items-center gap-1" title={t("page.rain")}>
                        <CloudRain className="size-3.5" aria-hidden />
                        {t("mm", { value: number.format(day.precipitation) })}
                      </span>
                      <span className="inline-flex items-center gap-1" title={t("page.wind")}>
                        <Wind className="size-3.5" aria-hidden />
                        {t("kmh", { value: Math.round(day.windSpeed) })}
                      </span>
                    </div>
                    </WeatherDayDialog>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      {waiting.length > 0 ? (
        <section className="grid gap-3 rounded-3xl border border-dashed border-border p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
              <CalendarClock className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-lg font-semibold tracking-tight">{t("waiting.title")}</h3>
              <p className="text-sm text-muted-foreground">{t("waiting.body")}</p>
            </div>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {waiting.map((destination) => (
              <li key={destination.id} className="grid min-w-0 content-start gap-2.5 rounded-2xl bg-surface px-3.5 py-3 text-sm">
                <div className="flex min-w-0 items-center gap-2.5">
                  <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-medium"><bdi>{destination.name}</bdi></span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatDateRange(destination.startDate, destination.endDate, locale)}
                  </span>
                </div>
                {/* Only stops still ahead: a past stop without a forecast has nothing "usual" worth guessing. */}
                {destination.startDate >= today ? (
                  <Suspense fallback={<TypicalWeatherSkeleton />}>
                    <TypicalWeather
                      lat={destination.lat}
                      lng={destination.lng}
                      start={destination.startDate}
                      end={destination.endDate}
                    />
                  </Suspense>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">{t("typical.source", { years: TYPICAL_YEARS })}</p>
        </section>
      ) : null}
    </div>
  );
}
