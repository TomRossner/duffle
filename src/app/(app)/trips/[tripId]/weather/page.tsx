import Link from "next/link";
import { CalendarDays, CloudRain, CloudSun, Droplets, MapPin, Wind } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { RefreshWeather } from "@/components/refresh-weather";
import { weatherLook } from "@/components/weather-mark";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { dayOfWeek, formatDateLong, formatDateRange, weekdayNames } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { cn } from "@/lib/utils";

/** Rain below this many millimetres doesn't count as a wet day. */
const WET_DAY_MM = 1;

/** A temperature kept left-to-right, so a minus sign stays in front of the number in Hebrew too. */
const degrees = (value: number) => `\u2066${Math.round(value)}°\u2069`;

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
      ) : (
        destinations.map((destination, index) => {
          const days = destination.weatherDays;
          const low = Math.min(...days.map((day) => day.tempMin));
          const high = Math.max(...days.map((day) => day.tempMax));
          const span = Math.max(high - low, 1);
          const wetDays = days.filter((day) => day.precipitation >= WET_DAY_MM).length;
          return (
            <section
              key={destination.id}
              style={{ "--i": index } as React.CSSProperties}
              className="stagger animate-fade-up overflow-hidden rounded-3xl bg-card shadow-soft ring-1 ring-foreground/[0.05]"
            >
              <header className="atmo-hero flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-5 pt-5 pb-4">
                <div className="min-w-0">
                  <h3 className="font-heading text-xl font-semibold tracking-tight break-words">{destination.name}</h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-foreground/70">
                    <CalendarDays className="size-3.5" aria-hidden />
                    {formatDateRange(destination.startDate, destination.endDate, locale)}
                  </p>
                </div>
                {days.length > 0 ? (
                  <p className="glass inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full px-3 py-1 text-xs font-medium">
                    <span className="tabular-nums">
                      {t("page.lows", { min: degrees(low) })}, {t("page.highs", { max: degrees(high) })}
                    </span>
                    <span aria-hidden className="text-foreground/40">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Droplets className="size-3.5" aria-hidden />
                      {wetDays > 0 ? t("page.rainDays", { count: wetDays }) : t("page.dry")}
                    </span>
                  </p>
                ) : null}
              </header>

              {days.length === 0 ? (
                <p className="flex items-start gap-2 px-5 py-5 text-sm text-muted-foreground">
                  <CloudSun className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {t("noDays")}
                </p>
              ) : (
                // Phones scroll the days sideways, fading at the edges; wider screens wrap them in a grid.
                <ol className="scrollbar-none flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pt-1 pb-5 [mask-image:linear-gradient(to_right,transparent,black_1.25rem,black_calc(100%-1.25rem),transparent)] sm:grid sm:grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] sm:overflow-visible sm:[mask-image:none]">
                  {days.map((day) => {
                    const look = weatherLook(day.condition);
                    const Icon = look.icon;
                    const condition = tLabels.dynamic(`weather.${day.condition}`, undefined, day.condition);
                    return (
                      <li
                        key={day.id}
                        title={`${formatDateLong(day.date, locale)} · ${condition}`}
                        className={cn("grid w-[7.5rem] shrink-0 snap-start gap-2 rounded-2xl p-3 sm:w-auto", look.panel)}
                      >
                        <div className="flex items-baseline justify-between gap-1">
                          <span className="text-sm font-semibold">{weekdays[dayOfWeek(day.date, locale)]}</span>
                          <span className="text-xs whitespace-nowrap opacity-70">{dayMonth.format(day.date)}</span>
                        </div>
                        <Icon className="size-7" aria-hidden />
                        <span className="sr-only">{condition}</span>
                        <div className="grid gap-1.5">
                          <p className="flex items-baseline gap-1.5 tabular-nums">
                            <span dir="ltr" className="font-heading text-xl font-semibold">{Math.round(day.tempMax)}°</span>
                            <span dir="ltr" className="text-sm opacity-70">{Math.round(day.tempMin)}°</span>
                          </p>
                          {/* Where today's low-to-high sits within the whole stay. */}
                          <span className="relative h-1 rounded-full bg-current/15" aria-hidden>
                            <span
                              className="absolute inset-y-0 rounded-full bg-current/70"
                              style={{
                                insetInlineStart: `${((day.tempMin - low) / span) * 100}%`,
                                width: `${Math.max(((day.tempMax - day.tempMin) / span) * 100, 6)}%`,
                              }}
                            />
                          </span>
                        </div>
                        <div className="grid gap-0.5 text-xs opacity-80">
                          <span className="inline-flex items-center gap-1" title={t("page.rain")}>
                            <CloudRain className="size-3.5" aria-hidden />
                            {t("mm", { value: number.format(day.precipitation) })}
                          </span>
                          <span className="inline-flex items-center gap-1" title={t("page.wind")}>
                            <Wind className="size-3.5" aria-hidden />
                            {t("kmh", { value: Math.round(day.windSpeed) })}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}
