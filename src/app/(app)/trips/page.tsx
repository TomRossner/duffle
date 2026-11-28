import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { PendingInvites } from "@/components/pending-invites";
import { ScanQrButton } from "@/components/scan-qr-button";
import { TripCard } from "@/components/trip-card";
import { WelcomeCard } from "@/components/welcome-card";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { countryList } from "@/lib/account-details";
import { formatDateRange } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { seasonToday, tripSeason } from "@/lib/season";
import { timingLabel } from "@/lib/timing-label";
import { requireUser } from "@/lib/trip-access";
import { tripTiming } from "@/lib/trip-timing";

export default async function TripsPage() {
  const user = await requireUser();
  const t = await getT("trips");
  const locale = t.locale;
  const memberships = await prisma.tripMember.findMany({
    where: { userId: user.id, status: "ACCEPTED" },
    include: {
      trip: {
        include: {
          destinations: { select: { lat: true } },
          members: {
            where: { status: "ACCEPTED" },
            select: { user: { select: { id: true, name: true, imageKey: true } } },
            take: 4,
          },
          _count: { select: { members: { where: { status: "ACCEPTED" } } } },
        },
      },
    },
    orderBy: { trip: { startDate: "asc" } },
  });

  const trips = memberships.map(({ trip }) => ({ trip, timing: tripTiming(trip.startDate, trip.endDate) }));
  const groups = [
    { key: "now", items: trips.filter((item) => item.timing.state === "now") },
    { key: "upcoming", items: trips.filter((item) => item.timing.state === "upcoming") },
    // Most recent first.
    { key: "past", items: trips.filter((item) => item.timing.state === "past").reverse() },
  ] as const;
  const firstName = user.name?.trim().split(/\s+/)[0];
  let index = 0;

  return (
    <div className="grid gap-8">
      <PageHeader
        title={firstName ? t("list.greeting", { name: firstName }) : t("list.greetingAnon")}
        description={t("list.intro")}
        actions={
          <>
            <ScanQrButton className="flex-1" />
            <Button nativeButton={false} variant="cta" className="flex-1 sm:flex-none" render={<Link href="/trips/new" />}>
              <Plus />
              {t("list.newTrip")}
            </Button>
          </>
        }
      />
      <PendingInvites userId={user.id} />
      {memberships.length === 0 ? (
        <WelcomeCard name={user.name} season={seasonToday()} />
      ) : (
        groups.map((group) =>
          group.items.length === 0 ? null : (
            <section key={group.key} className="grid gap-4">
              <SectionHeading title={t(`list.${group.key}`)} />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map(({ trip, timing }) => (
                  <TripCard
                    key={trip.id}
                    id={trip.id}
                    index={index++}
                    name={trip.name}
                    season={tripSeason(trip)}
                    dates={formatDateRange(trip.startDate, trip.endDate, locale)}
                    timing={timingLabel(t, timing)}
                    live={timing.state === "now"}
                    past={timing.state === "past"}
                    flags={trip.countries}
                    flagsLabel={countryList(trip.countries, locale)}
                    note={trip.coverNote}
                    travelers={trip.members.map((member) => member.user)}
                    travelerCount={t("list.travelersShort", { count: trip._count.members })}
                  />
                ))}
              </div>
            </section>
          ),
        )
      )}
    </div>
  );
}
