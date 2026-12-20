import { BedDouble, CalendarX2, CircleCheck } from "lucide-react";
import { bookingIdeaOf } from "@/lib/booking";
import { EmptyState } from "@/components/empty-state";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { StayCard, StayFormToggle, type StayStatus } from "@/components/stay-form";
import { deleteStay } from "@/lib/actions/schedule";
import { getT } from "@/i18n/server";
import { dateKey } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { formatMoney } from "@/lib/utils";

const DAY_MS = 86_400_000;
/** Missing nights named one by one before the rest are counted. */
const GAP_DATES_SHOWN = 3;

/** Each night from the first date up to (not including) the last, as "2026-11-28" keys. */
function nightsFrom(first: string, last: string) {
  const keys: string[] = [];
  for (let time = Date.parse(first); time < Date.parse(last); time += DAY_MS) {
    keys.push(new Date(time).toISOString().slice(0, 10));
  }
  return keys;
}

export default async function StaysPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip } = await requireTrip(tripId);
  const t = await getT("schedule");
  const tCommon = await getT("common");
  const locale = t.locale;
  const [destinations, stays] = await Promise.all([
    prisma.destination.findMany({ where: { tripId }, orderBy: [{ startDate: "asc" }, { endDate: "asc" }, { sortOrder: "asc" }] }),
    prisma.stay.findMany({
      where: { tripId },
      include: { expense: { select: { amount: true, currency: true } } },
      orderBy: { checkIn: "asc" },
    }),
  ]);
  const destinationOptions = destinations.map(({ id, name }) => ({ id, name }));
  // Stay times are the place's local wall-clock time, so compare by calendar day rather than to the minute.
  const today = dateKey(new Date());
  const statusOf = (checkIn: Date, checkOut: Date): StayStatus =>
    dateKey(checkOut) < today ? "past" : dateKey(checkIn) <= today ? "current" : "upcoming";
  const nightsOf = (stay: (typeof stays)[number]) => nightsFrom(dateKey(stay.checkIn), dateKey(stay.checkOut));
  const nights = stays.reduce((sum, stay) => sum + nightsOf(stay).length, 0);

  // Nights of the trip that no stay covers.
  const covered = new Set(stays.flatMap(nightsOf));
  const tripNights = nightsFrom(dateKey(trip.startDate), dateKey(trip.endDate));
  const gaps = tripNights.filter((night) => !covered.has(night));
  const dayMonth = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const shownGaps = gaps.slice(0, GAP_DATES_SHOWN).map((night) => dayMonth.format(new Date(night)));
  if (gaps.length > GAP_DATES_SHOWN) shownGaps.push(t("staysPage.more", { count: gaps.length - GAP_DATES_SHOWN }));
  const gapDates = new Intl.ListFormat(locale, { type: "conjunction" }).format(shownGaps);

  const cardFor = (stay: (typeof stays)[number], index: number) => {
    const status = statusOf(stay.checkIn, stay.checkOut);
    const stayNights = nightsOf(stay).length;
    const night =
      status !== "current"
        ? undefined
        : dateKey(stay.checkOut) === today
          ? ("checkout" as const)
          : { current: nightsFrom(dateKey(stay.checkIn), today).length + 1, total: stayNights };
    return (
      <div key={stay.id} style={{ "--i": index } as React.CSSProperties} className="contents">
        <StayCard
          tripId={tripId}
          destinations={destinationOptions}
          remove={deleteStay.bind(null, tripId, stay.id)}
          details={{
            lat: stay.lat,
            lng: stay.lng,
            cost: stay.expense ? formatMoney(Number(stay.expense.amount), stay.expense.currency, locale) : null,
            status,
            night,
            outsideTrip:
              dateKey(stay.checkIn) < dateKey(trip.startDate) || dateKey(stay.checkOut) > dateKey(trip.endDate),
            idea: bookingIdeaOf(stay),
          }}
          stay={{
            id: stay.id,
            name: stay.name,
            address: stay.address ?? "",
            destinationId: stay.destinationId ?? "",
            confirmation: stay.confirmation ?? "",
            notes: stay.notes ?? "",
            links: stay.links,
            checkIn: stay.checkIn.toISOString().slice(0, 16),
            checkOut: stay.checkOut.toISOString().slice(0, 16),
          }}
        />
      </div>
    );
  };
  const ahead = stays.filter((stay) => statusOf(stay.checkIn, stay.checkOut) !== "past");
  const past = stays.filter((stay) => statusOf(stay.checkIn, stay.checkOut) === "past");

  return (
    <div className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("staysPage.title")}
        description={t("staysPage.intro")}
        actions={<StayFormToggle tripId={tripId} destinations={destinationOptions} currency={trip.baseCurrency} />}
      />

      {stays.length === 0 ? (
        <EmptyState icon={BedDouble} title={t("stays.emptyTitle")}>
          {t("stays.emptyBody")}
        </EmptyState>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 font-medium text-secondary-foreground">
              <BedDouble className="size-3.5" aria-hidden />
              {t("stays.count", { count: stays.length })} · {tCommon("nights", { count: nights })}
            </span>
            {tripNights.length > 0 && gaps.length === 0 ? (
              <span className="tone-green inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium">
                <CircleCheck className="size-3.5 text-[var(--tone-icon)]" aria-hidden />
                {t("staysPage.covered")}
              </span>
            ) : null}
          </div>
          {/* The nights still without a bed: the thing worth knowing while planning where to sleep. */}
          {gaps.length > 0 ? (
            <p className="tone-amber flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium">
              <CalendarX2 className="mt-0.5 size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
              {t("staysPage.gap", { count: gaps.length, dates: gapDates })}
            </p>
          ) : null}

          {ahead.length > 0 ? (
            <div className="grid items-start gap-4 lg:grid-cols-2">{ahead.map(cardFor)}</div>
          ) : null}
          {past.length > 0 ? (
            <section className="grid gap-4">
              <SectionHeading title={t("staysPage.past")} />
              <div className="grid items-start gap-4 opacity-80 lg:grid-cols-2">{past.map(cardFor)}</div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
