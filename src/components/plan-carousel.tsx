"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { useCarousel } from "@/lib/use-carousel";
import { cn } from "@/lib/utils";

export type PlanSlideLabel = { tier: string; title: string; total: string | null; place?: string; approx?: boolean };

/** "~" before an estimated price; screen readers hear "about" instead of "tilde". */
export function Approx({ show = true }: { show?: boolean }) {
  const t = useT("planner");
  if (!show) return null;
  return (
    <>
      <span aria-hidden>~</span>
      <span className="sr-only">{t("plan.about")} </span>
    </>
  );
}

/**
 * The suggested plans one at a time. A bar with previous and next arrows and a pill per plan switches
 * between them, and the plan slides in from the side it comes from. Arrow keys and a swipe work too.
 * With plans for several places, a row of places sits above the bar, the bar shows the chosen place's
 * plans, and the arrows carry on from one place's last plan to the next place's first.
 */
export function PlanCarousel({ labels, slides }: { labels: PlanSlideLabel[]; slides: React.ReactNode[] }) {
  const t = useT("planner");
  const count = slides.length;
  const { current, go, onKeyDown, swipe, slideClass } = useCarousel(count, "plan-tab");
  const places = [...new Set(labels.map((label) => label.place).filter((place): place is string => Boolean(place)))];
  const currentPlace = labels[current]?.place;
  // The plans in the bar: the current place's, or all of them when there is one place.
  const shown = labels.map((label, index) => ({ label, index })).filter(({ label }) => places.length < 2 || label.place === currentPlace);

  return (
    <div className="grid gap-4">
      {places.length > 1 ? (
        <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label={t("plan.places")}>
          {places.map((place) => (
            <button
              key={place}
              type="button"
              aria-pressed={place === currentPlace}
              onClick={() => go(labels.findIndex((label) => label.place === place))}
              className={cn(
                "cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition-colors duration-200 outline-none focus-visible:ring-4 focus-visible:ring-ring/30",
                place === currentPlace ? "bg-primary text-primary-foreground ring-primary" : "text-muted-foreground ring-foreground/10 hover:bg-secondary/60",
              )}
            >
              <bdi>{place}</bdi>
            </button>
          ))}
        </div>
      ) : null}
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={t("plan.title")}
        onKeyDown={onKeyDown}
        className="flex items-center gap-2 rounded-3xl bg-card p-2 shadow-soft ring-1 ring-foreground/[0.05]"
      >
        <Button variant="ghost" size="icon" aria-label={t("plan.previous")} disabled={current === 0} onClick={() => go(current - 1)}>
          <ChevronLeft className="rtl:rotate-180" />
        </Button>
        <div className="grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-1.5" role="tablist" aria-label={t("plan.title")}>
          {shown.map(({ label, index }) => (
            <button
              key={index}
              type="button"
              role="tab"
              id={`plan-tab-${index}`}
              aria-selected={index === current}
              aria-controls="plan-slide"
              tabIndex={index === current ? 0 : -1}
              onClick={() => go(index)}
              className={cn(
                "grid min-w-0 cursor-pointer justify-items-center gap-0.5 rounded-2xl px-2 py-2 text-center transition-colors duration-200 outline-none focus-visible:ring-4 focus-visible:ring-ring/30",
                index === current ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/50",
              )}
            >
              <span className={cn("text-[0.6875rem] font-semibold tracking-wide uppercase", index === current && "text-primary")}>{label.tier}</span>
              <span className="w-full truncate text-sm font-medium tabular-nums">{label.total ? <><Approx show={label.approx} />{label.total}</> : label.title}</span>
            </button>
          ))}
        </div>
        <Button variant="ghost" size="icon" aria-label={t("plan.next")} disabled={current === count - 1} onClick={() => go(current + 1)}>
          <ChevronRight className="rtl:rotate-180" />
        </Button>
      </div>

      <p className="sr-only" aria-live="polite">
        {t("plan.position", { current: String(current + 1), count: String(count) })}
      </p>

      <div
        id="plan-slide"
        role="tabpanel"
        aria-labelledby={`plan-tab-${current}`}
        className="overflow-x-clip touch-pan-y"
        {...swipe}
      >
        <div key={current} className={slideClass}>
          {slides[current]}
        </div>
      </div>
    </div>
  );
}
