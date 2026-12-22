"use client";

import { ChevronLeft, ChevronRight, NotebookPen, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { useCarousel } from "@/lib/use-carousel";
import { cn } from "@/lib/utils";

/**
 * The two ways to start a trip, one at a time: let Packstork plan it, or fill it in yourself. Both forms
 * stay on the page, so switching between them keeps what was typed.
 */
export function NewTripCarousel({ planner, manual }: { planner: React.ReactNode; manual: React.ReactNode }) {
  const t = useT("planner");
  const ways = [
    { icon: WandSparkles, title: t("entry.title"), slide: planner },
    { icon: NotebookPen, title: t("entry.manual"), slide: manual },
  ];
  const { current, go, onKeyDown, swipe, slideClass } = useCarousel(ways.length, "way-tab");

  return (
    <section aria-roledescription="carousel" aria-label={t("entry.choose")} className="grid gap-4">
      <div onKeyDown={onKeyDown} className="flex items-center gap-1 rounded-3xl bg-card p-2 shadow-soft ring-1 ring-foreground/[0.05] sm:gap-2">
        <Button type="button" variant="ghost" size="icon" aria-label={t("entry.previous")} disabled={current === 0} onClick={() => go(current - 1)}>
          <ChevronLeft className="rtl:rotate-180" />
        </Button>
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5" role="tablist" aria-label={t("entry.choose")}>
          {ways.map(({ icon: Icon, title }, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              id={`way-tab-${index}`}
              aria-selected={index === current}
              aria-controls={`way-slide-${index}`}
              tabIndex={index === current ? 0 : -1}
              onClick={() => go(index)}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-center text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-4 focus-visible:ring-ring/30 sm:flex-row sm:gap-2",
                index === current ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/50",
              )}
            >
              <Icon className={cn("size-4 shrink-0", index === current && "text-primary")} />
              <span className="text-balance">{title}</span>
            </button>
          ))}
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label={t("entry.next")} disabled={current === ways.length - 1} onClick={() => go(current + 1)}>
          <ChevronRight className="rtl:rotate-180" />
        </Button>
      </div>

      {/* The clip leaves room at the sides for the cards' shadows. */}
      <div className="-mx-4 touch-pan-y overflow-x-clip px-4" {...swipe}>
        {ways.map(({ slide }, index) => (
          <div
            key={index}
            id={`way-slide-${index}`}
            role="tabpanel"
            aria-labelledby={`way-tab-${index}`}
            hidden={index !== current}
            className={slideClass}
          >
            {slide}
          </div>
        ))}
      </div>
    </section>
  );
}
