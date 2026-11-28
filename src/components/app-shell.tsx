import Link from "next/link";
import { after } from "next/server";
import { AppNav, BottomNav } from "@/components/app-nav";
import { BackButton } from "@/components/back-button";
import { NotificationBell } from "@/components/notification-bell";
import { UserMenu } from "@/components/user-menu";
import { refreshUpcomingFlights } from "@/lib/flight-refresh";
import { prisma } from "@/lib/prisma";
import { seasonToday } from "@/lib/season";
import { requireUser } from "@/lib/trip-access";

/** The Duffle mark and wordmark. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 ${className ?? ""}`}>
      <img src="/duffle-bag.webp" alt="" className="h-8 w-auto -translate-y-px sm:h-9" />
      <span className="font-heading text-[1.35rem] font-semibold tracking-tight text-foreground">Duffle</span>
    </span>
  );
}

export async function AppShell({ children }: { children: React.ReactNode }) {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: { id: true, name: true, imageKey: true, country: true },
  });
  if (!user) return null;
  // Once the page is sent, check the traveler's upcoming flights for airline changes (throttled inside).
  after(() =>
    refreshUpcomingFlights(user.id).catch((error) => console.error("[flight-refresh] Failed:", error)),
  );

  return (
    <div data-season={seasonToday(user.country)} className="atmo-wash flex min-h-full flex-1 flex-col">
      <header className="glass sticky top-0 z-40 border-b border-foreground/[0.06]">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-5">
          <Link href="/trips" aria-label="Duffle" className="rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/30">
            <Wordmark />
          </Link>
          <AppNav />
          <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
            <NotificationBell />
            <UserMenu user={{ id: user.id, name: user.name, imageKey: user.imageKey }} />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 pt-5 pb-28 sm:pt-8 sm:pb-16">
        <BackButton />
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
