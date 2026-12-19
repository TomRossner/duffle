"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowUp, CloudRain, Droplet, Moon, Sun, Sunrise, Sunset, Wind, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { WeatherArt } from "@/components/weather-art";
import { weatherLook } from "@/components/weather-mark";
import { buttonVariants } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n/client";
import { getWeatherDayDetail } from "@/lib/actions/weather";
import { cn } from "@/lib/utils";
import type { DayDetail } from "@/lib/weather";

export type WeatherDaySummary = {
  tempMax: number;
  tempMin: number;
  precipitation: number;
  windSpeed: number;
  condition: string;
};

/** A temperature kept left-to-right, so a minus sign stays in front of the number in Hebrew too. */
const degrees = (value: number) => `⁦${Math.round(value)}°⁩`;

const COMPASS = ["n", "ne", "e", "se", "s", "sw", "w", "nw"] as const;

function uvLevel(uv: number) {
  if (uv < 3) return { key: "low", tone: "tone-green" } as const;
  if (uv < 6) return { key: "moderate", tone: "tone-amber" } as const;
  if (uv < 8) return { key: "high", tone: "tone-orange" } as const;
  if (uv < 11) return { key: "veryHigh", tone: "tone-rose" } as const;
  return { key: "extreme", tone: "tone-violet" } as const;
}

/** The hour the strip starts at, so a day opens on the morning rather than midnight. */
const FIRST_SHOWN_HOUR = 7;

// Start the hour strip in the morning. A ref callback runs each time the strip mounts, before it's
// painted, so it never shows midnight first and still starts there when the day is opened again.
// Kept outside the component so React doesn't call it again on later renders and undo a drag.
function startInMorning(strip: HTMLOListElement | null) {
  if (!strip) return;
  const first = strip.children[FIRST_SHOWN_HOUR] as HTMLElement | undefined;
  if (!first) return;
  // Measured within the strip, so the dialog's opening animation doesn't skew it.
  const start = strip.children[0] as HTMLElement;
  const offset = Math.abs(first.offsetLeft - start.offsetLeft);
  strip.scrollLeft = getComputedStyle(strip).direction === "rtl" ? -offset : offset;
}

/** Below this chance of rain or snow, an hour doesn't mention it. */
const SHOWN_CHANCE_PERCENT = 10;
/** Below this many millimetres, an hour doesn't mention the amount. */
const SHOWN_AMOUNT_MM = 0.1;

/** How far the mouse moves before a press counts as a drag. */
const DRAG_THRESHOLD_PX = 4;

/**
 * Lets a mouse drag a horizontal strip sideways, the way a finger swipes it. Touch and pens keep their
 * native scrolling. Snapping is paused mid-drag so it doesn't fight the pointer.
 */
function dragToScroll(): React.HTMLAttributes<HTMLElement> {
  let start: { x: number; scrollLeft: number; id: number } | null = null;
  let dragging = false;
  const end = (strip: HTMLElement) => {
    if (start && strip.hasPointerCapture(start.id)) strip.releasePointerCapture(start.id);
    start = null;
    if (!dragging) return;
    dragging = false;
    strip.removeAttribute("data-dragging");
    // Settle on the nearest hour once let go.
    const left = strip.scrollLeft;
    strip.style.scrollSnapType = "";
    strip.scrollLeft = left;
  };
  return {
    onPointerDown: (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      start = { x: event.clientX, scrollLeft: event.currentTarget.scrollLeft, id: event.pointerId };
    },
    onPointerMove: (event) => {
      if (!start) return;
      const strip = event.currentTarget;
      const moved = event.clientX - start.x;
      if (!dragging) {
        if (Math.abs(moved) < DRAG_THRESHOLD_PX) return;
        dragging = true;
        strip.setPointerCapture(start.id);
        strip.setAttribute("data-dragging", "");
        strip.style.scrollSnapType = "none";
      }
      // The same subtraction works right to left, where scrollLeft runs negative.
      strip.scrollLeft = start.scrollLeft - moved;
    },
    onPointerUp: (event) => end(event.currentTarget),
    onPointerCancel: (event) => end(event.currentTarget),
    onLostPointerCapture: (event) => end(event.currentTarget),
    // Stop the browser dragging the icons as images.
    onDragStart: (event) => event.preventDefault(),
  };
}

/**
 * A weather tile that opens the day in full: the saved summary at once, then hour-by-hour detail,
 * feels-like, wind, UV and daylight fetched when it opens.
 */
export function WeatherDayDialog({
  destinationId,
  place,
  dateKey,
  dateLabel,
  summary,
  className,
  children,
}: {
  destinationId: string;
  place: string;
  /** "2026-11-28" */
  dateKey: string;
  dateLabel: string;
  summary: WeatherDaySummary;
  className?: string;
  children: React.ReactNode;
}) {
  const t = useT("weather");
  const tLabels = useT("labels");
  const tCommon = useT("common");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<DayDetail | null | undefined>(undefined);
  const [, startLoading] = useTransition();
  const requested = useRef(false);
  const [drag] = useState(dragToScroll);

  const look = weatherLook(summary.condition);
  const condition = tLabels.dynamic(`weather.${summary.condition}`, undefined, summary.condition);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  // Open-Meteo gives local times at the place ("2026-11-28T07:00"); show them as they are.
  const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  const time = (value: string) => clock.format(new Date(`${value}Z`));

  // Started on hover or focus too, so the detail is usually there by the time the day opens.
  const load = () => {
    if (requested.current) return;
    requested.current = true;
    startLoading(async () => {
      const result = await getWeatherDayDetail(destinationId, dateKey).catch(() => ({ detail: null }));
      setDetail(result.detail);
    });
  };


  const direction =
    detail?.windDirection != null ? COMPASS[Math.round(detail.windDirection / 45) % 8] : null;
  const uv = detail?.uv != null ? uvLevel(detail.uv) : null;
  // Whether any hour mentions rain or snow; on a dry day the strip leaves those lines out entirely.
  const wet = !!detail?.hours.some(
    (hour) => (hour.rainChance ?? 0) >= SHOWN_CHANCE_PERCENT || hour.precipitation >= SHOWN_AMOUNT_MM,
  );

  return (
    <>
      <button
        type="button"
        className={cn(
          "group w-full cursor-pointer text-start transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-soft focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          className,
        )}
        aria-label={t("detail.open", { date: dateLabel })}
        onPointerEnter={load}
        onFocus={load}
        onClick={() => {
          setOpen(true);
          load();
        }}
      >
        {children}
      </button>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup className="dialog-popup max-w-xl">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="grid min-w-0 gap-0.5">
                  <Dialog.Title className="font-heading text-xl font-semibold tracking-tight text-balance">
                    {dateLabel}
                  </Dialog.Title>
                  <Dialog.Description className="text-sm text-muted-foreground"><bdi>{place}</bdi></Dialog.Description>
                </div>
                <Dialog.Close
                  className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "-me-2 -mt-1 shrink-0 rounded-full")}
                  aria-label={tCommon("close")}
                >
                  <X />
                </Dialog.Close>
              </div>

              {/* One shrinkable column, so the hour strip scrolls inside the dialog instead of stretching it. */}
              <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                {/* The day at a glance, from the saved forecast, so it shows straight away. */}
                <section className={cn("flex items-center gap-4 rounded-3xl p-4", look.panel)}>
                  <WeatherArt condition={summary.condition} className="size-16" />
                  <div className="min-w-0">
                    <p className="flex items-baseline gap-2 tabular-nums">
                      <span className="font-heading text-4xl font-semibold">{degrees(summary.tempMax)}</span>
                      <span className="text-lg opacity-70">{degrees(summary.tempMin)}</span>
                    </p>
                    <p className="font-medium">{condition}</p>
                    {/* Its line is kept while the detail loads, so the card doesn't grow when it arrives. */}
                    {detail === undefined ? (
                      <p className="flex h-5 items-center" aria-hidden>
                        <span className="h-3 w-36 animate-pulse rounded-full bg-current/15" />
                      </p>
                    ) : detail?.feelsMin != null && detail.feelsMax != null ? (
                      <p className="h-5 animate-fade-in text-sm opacity-80">
                        {t("detail.feelsLike", { min: degrees(detail.feelsMin), max: degrees(detail.feelsMax) })}
                      </p>
                    ) : null}
                  </div>
                </section>

                {detail === undefined ? (
                  // Shaped like what's coming, so nothing moves when it arrives.
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-5" aria-busy>
                    <span className="sr-only">{t("detail.loading")}</span>
                    <div className="grid gap-2">
                      <span className="h-5 w-28 animate-pulse rounded-full bg-muted" />
                      <div className="flex gap-1.5 overflow-hidden pb-2">
                        {Array.from({ length: 9 }, (_, index) => (
                          <span key={index} className="h-[6.875rem] w-16 shrink-0 animate-pulse rounded-2xl bg-muted" />
                        ))}
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {/* Rain and wind run to two lines; daylight and UV are shorter. */}
                      {["h-[7.75rem]", "h-[7.75rem]", "h-[6.5rem]", "h-[6.5rem]"].map((height, index) => (
                        <span key={index} className={cn(height, "animate-pulse rounded-2xl bg-muted")} />
                      ))}
                    </div>
                  </div>
                ) : detail === null ? (
                  <p className="rounded-2xl bg-surface px-4 py-3 text-sm text-muted-foreground">{t("detail.failed")}</p>
                ) : (
                  <div className="grid animate-fade-in grid-cols-[minmax(0,1fr)] gap-5">
                    <section className="grid min-w-0 gap-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <h3 className="text-sm font-semibold">{t("detail.hourly")}</h3>
                        {wet ? <p className="text-xs text-muted-foreground">{t("detail.hourlyKey")}</p> : null}
                      </div>
                      <ol
                        ref={startInMorning}
                        {...drag}
                        className="hour-strip relative -mx-1 flex snap-x gap-1.5 overflow-x-auto overscroll-x-contain px-1 pb-2"
                      >
                        {detail.hours.map((hour) => {
                          const hourLook = weatherLook(hour.condition);
                          // A clear night shows a moon rather than a sun.
                          const HourIcon = hour.condition === "Clear" && !hour.isDay ? Moon : hourLook.icon;
                          return (
                            <li
                              key={hour.time}
                              className={cn(
                                "grid w-16 shrink-0 snap-start justify-items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center",
                                hour.isDay ? "bg-surface" : "bg-muted",
                              )}
                            >
                              <span className="text-xs text-muted-foreground">{time(hour.time)}</span>
                              <HourIcon className="size-5" aria-hidden />
                              <span className="font-heading text-sm font-semibold tabular-nums">{degrees(hour.temp)}</span>
                              {/* Chance and amount each on their own line, kept even when empty so the tiles line up.
                                  The chance runs out near the end of the forecast range; the amount carries on. */}
                              {wet ? (
                              <span className="grid h-8 content-start text-[0.6875rem] leading-4 font-medium text-sky-700 tabular-nums dark:text-sky-300">
                                <span className="inline-flex items-center justify-center gap-0.5">
                                  {hour.rainChance != null && hour.rainChance >= SHOWN_CHANCE_PERCENT ? (
                                    <>
                                      <Droplet className="size-3" aria-hidden />
                                      {`${hour.rainChance}%`}
                                    </>
                                  ) : null}
                                </span>
                                <span className="opacity-80">
                                  {hour.precipitation >= SHOWN_AMOUNT_MM
                                    ? t("mm", { value: number.format(hour.precipitation) })
                                    : null}
                                </span>
                              </span>
                              ) : null}
                            </li>
                          );
                        })}
                      </ol>
                    </section>

                    <section className="grid gap-3 sm:grid-cols-2">
                      <Fact icon={<CloudRain />} label={t("detail.rain")}>
                        <p className="font-heading text-lg font-semibold">
                          {summary.precipitation > 0 ? t("mm", { value: number.format(summary.precipitation) }) : t("detail.noRain")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {[
                            detail.rainChance ? t("detail.rainChance", { chance: detail.rainChance }) : null,
                            detail.rainHours ? t("detail.rainHours", { count: Math.round(detail.rainHours) }) : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </Fact>

                      <Fact icon={<Wind />} label={t("detail.wind")}>
                        <p className="flex items-center gap-2 font-heading text-lg font-semibold">
                          {t("kmh", { value: Math.round(summary.windSpeed) })}
                          {detail.windDirection != null ? (
                            // The arrow points where the wind blows to.
                            <ArrowUp
                              className="size-4 text-muted-foreground"
                              style={{ rotate: `${detail.windDirection + 180}deg` }}
                              aria-hidden
                            />
                          ) : null}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {[
                            direction ? t("detail.from", { direction: t(`detail.compass.${direction}`) }) : null,
                            detail.gusts != null ? t("detail.gusts", { value: Math.round(detail.gusts) }) : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </Fact>

                      {detail.sunrise && detail.sunset ? (
                        <Fact icon={<Sun />} label={t("detail.sun")}>
                          <p className="flex flex-wrap items-center gap-x-3 font-heading text-lg font-semibold">
                            <span className="inline-flex items-center gap-1.5">
                              <Sunrise className="size-4 text-muted-foreground" aria-label={t("detail.sunrise")} />
                              {time(detail.sunrise)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Sunset className="size-4 text-muted-foreground" aria-label={t("detail.sunset")} />
                              {time(detail.sunset)}
                            </span>
                          </p>
                          {detail.daylight != null ? (
                            <p className="text-sm text-muted-foreground">
                              {t("detail.daylight", {
                                hours: Math.floor(detail.daylight / 3600),
                                minutes: Math.round((detail.daylight % 3600) / 60),
                              })}
                            </p>
                          ) : null}
                        </Fact>
                      ) : null}

                      {uv && detail.uv != null ? (
                        <Fact icon={<Sun />} label={t("detail.uv")}>
                          <p className="flex items-center gap-2 font-heading text-lg font-semibold">
                            {number.format(Math.round(detail.uv))}
                            <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", uv.tone)}>
                              {t(`detail.uvLevel.${uv.key}`)}
                            </span>
                          </p>
                        </Fact>
                      ) : null}
                    </section>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">{t("detail.source")}</p>
              </div>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-1 rounded-2xl bg-surface p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase [&_svg]:size-3.5">
        {icon}
        {label}
      </p>
      {children}
    </div>
  );
}
