"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Luggage, UserRound, WalletCards, type LucideIcon } from "lucide-react";
import { Hanger } from "@/components/icons/hanger";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const links = [
  { href: "/trips", label: "trips", icon: Luggage },
  { href: "/closet", label: "closet", icon: Hanger },
  { href: "/documents", label: "documents", icon: WalletCards },
] as const satisfies readonly { href: string; label: string; icon: LucideIcon }[];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Inside a trip, phones get the trip's own bottom bar instead of the app's. */
export function inTrip(pathname: string) {
  return /^\/trips\/(?!new(?:\/|$))[^/]+/.test(pathname);
}

/** The header links on tablets and desktops. */
export function AppNav() {
  const t = useT("nav");
  const pathname = usePathname();
  return (
    <nav aria-label={t("main")} className="hidden items-center gap-1 rounded-full bg-secondary/60 p-1 ring-1 ring-foreground/[0.04] sm:flex">
      {links.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-200",
              active ? "bg-card text-primary shadow-soft" : "text-foreground/70 hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}

/** The tab bar along the bottom of the screen on phones. */
export function BottomNav() {
  const t = useT("nav");
  const pathname = usePathname();
  if (inTrip(pathname)) return null;
  const items = [...links, { href: "/profile", label: "profile", icon: UserRound } as const];
  return (
    <nav
      aria-label={t("main")}
      className="fixed inset-x-0 bottom-0 bg-card z-40 border-t border-foreground/[0.06] pb-[env(safe-area-inset-bottom)] sm:hidden"
    >
      <div className="grid grid-cols-4">
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-1 pt-2.5 pb-2 text-[0.72rem] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid h-8 w-14 place-items-center rounded-full transition-[background-color,transform] duration-300 ease-[var(--ease-spring)]",
                  active ? "scale-100 bg-secondary" : "scale-90",
                )}
              >
                <Icon className="size-[1.35rem]" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
              </span>
              {t(label)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
