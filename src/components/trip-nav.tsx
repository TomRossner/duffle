"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  BedDouble,
  CalendarDays,
  CloudSun,
  FileText,
  House,
  ListChecks,
  Luggage,
  Map,
  Grip,
  ShieldCheck,
  Sparkles,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useT } from "@/i18n/client";
import type { Messages } from "@/i18n/messages/en";
import { cn } from "@/lib/utils";

type NavKey = keyof Messages["nav"];
type Section = { href: string; label: NavKey; icon: LucideIcon; tone: string };

const groups: { label: NavKey; sections: Section[] }[] = [
  {
    label: "groupPlan",
    sections: [
      { href: "", label: "overview", icon: House, tone: "tone-emerald" },
      { href: "/schedule", label: "schedule", icon: CalendarDays, tone: "tone-indigo" },
      { href: "/map", label: "map", icon: Map, tone: "tone-teal" },
      { href: "/stays", label: "stays", icon: BedDouble, tone: "tone-violet" },
      { href: "/assistant", label: "assistant", icon: Sparkles, tone: "tone-cyan" },
    ],
  },
  {
    label: "groupEssentials",
    sections: [
      { href: "/weather", label: "weather", icon: CloudSun, tone: "tone-sky" },
      { href: "/packing", label: "packing", icon: Luggage, tone: "tone-amber" },
      { href: "/todos", label: "todos", icon: ListChecks, tone: "tone-fuchsia" },
    ],
  },
  { label: "groupMoney", sections: [{ href: "/money", label: "money", icon: Wallet, tone: "tone-lime" }] },
  {
    label: "groupPaperwork",
    sections: [
      { href: "/documents", label: "tripDocuments", icon: FileText, tone: "tone-orange" },
      { href: "/insurance", label: "insurance", icon: ShieldCheck, tone: "tone-rose" },
    ],
  },
];

const allSections = groups.flatMap((group) => group.sections);
/** What the phone bar shows directly; the rest sit behind "More". */
const primary = ["", "/schedule", "/map", "/money"];

function useActive(tripId: string) {
  const pathname = usePathname();
  return (section: Section) => {
    const href = `/trips/${tripId}${section.href}`;
    return section.href === "" ? pathname === href : pathname.startsWith(href);
  };
}

/** Grouped section links down the side of a trip, on large screens. */
export function TripSidebar({ tripId }: { tripId: string }) {
  const t = useT("nav");
  const isActive = useActive(tripId);
  return (
    <nav aria-label={t("tripSections")} className="sticky top-24 hidden self-start lg:block">
      <div className="grid gap-5 rounded-3xl bg-card p-3 shadow-soft ring-1 ring-foreground/[0.05]">
        {groups.map((group) => (
          <div key={group.label} className="grid gap-0.5">
            <p className="px-3 pb-1 text-[0.7rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {t(group.label)}
            </p>
            {group.sections.map((section) => {
              const active = isActive(section);
              const Icon = section.icon;
              return (
                <Link
                  key={section.href}
                  href={`/trips/${tripId}${section.href}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-2xl px-2 py-1.5 text-sm font-medium transition-[background-color,color] duration-200",
                    active ? "bg-secondary text-foreground" : "text-foreground/70 hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-xl transition-transform duration-300 ease-[var(--ease-spring)] group-hover:scale-105",
                      active ? section.tone : "bg-transparent [&_svg]:text-muted-foreground",
                    )}
                  >
                    <Icon className="size-[1.05rem]" aria-hidden />
                  </span>
                  {t(section.label)}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}

/** A row of section pills on tablets. */
export function TripTabs({ tripId }: { tripId: string }) {
  const t = useT("nav");
  const isActive = useActive(tripId);
  const pathname = usePathname();
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Keep the active pill in view.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const active = scroller?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!scroller || !active) return;
    const row = scroller.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    scroller.scrollBy({ left: tab.left + tab.width / 2 - (row.left + row.width / 2), behavior: "smooth" });
  }, [pathname]);

  return (
    <nav aria-label={t("tripSections")} className="sticky top-16 z-30 bg-card -mx-4 hidden border-b border-foreground/[0.05] px-4 py-2 sm:block lg:hidden">
      {/* Faded edges show the row scrolls; the padding keeps the first and last pills clear of the fade. */}
      <div
        ref={scrollerRef}
        className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-6 [mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]"
      >
        {allSections.map((section) => {
          const active = isActive(section);
          const Icon = section.icon;
          return (
            <Link
              key={section.href}
              href={`/trips/${tripId}${section.href}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-200",
                active ? "bg-secondary text-foreground" : "text-foreground/65 hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              <Icon className={cn("size-4", active ? "text-primary" : "")} aria-hidden />
              {t(section.label)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** The bottom bar on phones: the four most-used sections, and "More" for the rest. */
export function TripBottomBar({ tripId }: { tripId: string }) {
  const t = useT("nav");
  const isActive = useActive(tripId);
  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }
  const shown = allSections.filter((section) => primary.includes(section.href));
  const rest = allSections.filter((section) => !primary.includes(section.href));
  const moreActive = rest.some(isActive);

  const tab = (active: boolean) =>
    cn(
      "relative flex flex-col items-center gap-1 pt-2.5 pb-2 text-[0.72rem] font-medium transition-colors",
      active ? "text-primary" : "text-muted-foreground",
    );
  const pill = (active: boolean) =>
    cn(
      "grid h-8 w-14 place-items-center rounded-full transition-[background-color,transform] duration-300 ease-[var(--ease-spring)]",
      active ? "scale-100 bg-secondary" : "scale-90",
    );

  return (
    <>
      <nav
        aria-label={t("tripSections")}
        className="fixed inset-x-0 bottom-0 bg-card z-40 border-t border-foreground/[0.06] pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        <div className="grid grid-cols-5">
          {shown.map((section) => {
            const active = isActive(section);
            const Icon = section.icon;
            return (
              <Link
                key={section.href}
                href={`/trips/${tripId}${section.href}`}
                aria-current={active ? "page" : undefined}
                className={tab(active)}
              >
                <span className={pill(active)}>
                  <Icon className="size-[1.35rem]" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                </span>
                {t(section.label)}
              </Link>
            );
          })}
          <button type="button" className={tab(moreActive)} onClick={() => setOpen(true)} aria-haspopup="dialog">
            <span className={pill(moreActive)}>
              <Grip className="size-[1.35rem]" strokeWidth={moreActive ? 2.2 : 1.8} aria-hidden />
            </span>
            {t("more")}
          </button>
        </div>
      </nav>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup
              className="dialog-popup"
              ref={popupRef}
              // Keyboard users start on the first item; a tap focuses the sheet itself, so no ring shows.
              initialFocus={(type) => (type === "keyboard" ? true : popupRef.current)}
            >
              <Dialog.Title className="mb-4 font-heading text-lg font-semibold">{t("tripSections")}</Dialog.Title>
              <div className="grid grid-cols-3 gap-2.5">
                {allSections.map((section, index) => {
                  const active = isActive(section);
                  const Icon = section.icon;
                  return (
                    <Link
                      key={section.href}
                      href={`/trips/${tripId}${section.href}`}
                      aria-current={active ? "page" : undefined}
                      style={{ "--i": index } as React.CSSProperties}
                      className={cn(
                        "stagger flex animate-fade-up flex-col items-center gap-2 rounded-2xl p-3 text-center text-sm font-medium transition-colors",
                        active ? "bg-secondary ring-1 ring-primary/20" : "bg-surface hover:bg-secondary/70",
                      )}
                      onClick={() => setOpen(false)}
                    >
                      <span className={cn("grid size-11 place-items-center rounded-2xl", section.tone)}>
                        <Icon className="size-5" aria-hidden />
                      </span>
                      {t(section.label)}
                    </Link>
                  );
                })}
              </div>
              <Link
                href="/trips"
                className="mt-4 flex items-center justify-center rounded-full py-3 text-sm font-medium text-muted-foreground hover:bg-secondary"
              >
                {t("allTrips")}
              </Link>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
