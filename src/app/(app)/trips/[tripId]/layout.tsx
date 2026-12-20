import { FlagStack } from "@/components/country-flag";
import { CopyTripDialog } from "@/components/copy-trip-dialog";
import { resetShareLink, turnOffShareLink } from "@/lib/actions/share-link";
import { EditTripDialog } from "@/components/edit-trip-dialog";
import { ShareTrip } from "@/components/share-trip";
import { TripHero } from "@/components/trip-hero";
import { TripBottomBar, TripSidebar, TripTabs } from "@/components/trip-nav";
import { getT } from "@/i18n/server";
import { countryList } from "@/lib/account-details";
import { formatDateRange } from "@/lib/dates";
import { tripJoinUrl, tripShareUrl } from "@/lib/join-url";
import { prisma } from "@/lib/prisma";
import { tripSeason } from "@/lib/season";
import { timingLabel } from "@/lib/timing-label";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { addTripCountries } from "@/lib/trip-countries";
import { tripTiming } from "@/lib/trip-timing";

export default async function TripLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params;
  const { trip: stored, membership } = await requireTrip(tripId);
  const [t, destinations, members, scheduleCount, activityCount, stayCount] = await Promise.all([
    getT("trips"),
    prisma.destination.findMany({ where: { tripId }, select: { lat: true, lng: true } }),
    acceptedMembers(tripId),
    prisma.scheduleItem.count({ where: { tripId } }),
    prisma.activity.count({ where: { destination: { tripId }, startAt: { not: null } } }),
    prisma.stay.count({ where: { tripId } }),
  ]);
  // A trip with places but no countries (made before places brought theirs, or by the planner) gets them once.
  const trip =
    stored.countries.length === 0 && destinations.length > 0
      ? { ...stored, countries: await addTripCountries(tripId, [], destinations) }
      : stored;
  const season = tripSeason({ ...trip, destinations });
  const timing = tripTiming(trip.startDate, trip.endDate);

  return (
    <div data-season={season} className="grid min-w-0 gap-5 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8">
      <TripSidebar tripId={tripId} />
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-5 sm:gap-6">
        <TripHero
          tripId={tripId}
          season={season}
          name={trip.name}
          dates={formatDateRange(trip.startDate, trip.endDate, t.locale)}
          timing={timingLabel(t, timing)}
          live={timing.state === "now"}
          flags={
            trip.countries.length > 0 ? (
              <FlagStack codes={trip.countries} label={countryList(trip.countries, t.locale)} size="sm" />
            ) : null
          }
          travelers={members.map((member) => member.user)}
          action={
            <>
              <EditTripDialog
                trip={trip}
                isAdmin={membership.role === "ADMIN"}
                datedPlans={scheduleCount + activityCount + stayCount}
                automaticSeason={tripSeason({ ...trip, banner: null, destinations })}
              />
              <CopyTripDialog trip={trip} />
              <ShareTrip
                tripId={tripId}
                name={trip.name}
                url={tripJoinUrl(trip.joinToken)}
                family={{
                  url: trip.shareToken ? tripShareUrl(trip.shareToken) : null,
                  canManage: membership.role === "ADMIN",
                  reset: resetShareLink.bind(null, tripId),
                  turnOff: turnOffShareLink.bind(null, tripId),
                }}
              />
            </>
          }
        />
        <TripTabs tripId={tripId} />
        <div className="min-w-0 animate-fade-up">{children}</div>
      </div>
      <TripBottomBar tripId={tripId} />
    </div>
  );
}
