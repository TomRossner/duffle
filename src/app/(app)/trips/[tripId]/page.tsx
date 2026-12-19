import Link from "next/link";
import { ArrowRight, BellRing, CalendarClock, CloudSun, ListChecks, Luggage, MapPinned, Plus, UserPlus, Users, Wallet } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { DestinationRow } from "@/components/destination-card";
import { Field } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { IconTile } from "@/components/icon-tile";
import { KindIcon } from "@/components/kind-icon";
import { MemberMenu } from "@/components/member-menu";
import { MemberTag } from "@/components/member-tag";
import { Money } from "@/components/money-view";
import { ProgressRing } from "@/components/progress-ring";
import { ShareJoinLinkButton } from "@/components/share-trip";
import { TodayCard } from "@/components/today-card";
import { WeatherArt } from "@/components/weather-art";
import { WeatherDayDialog } from "@/components/weather-day-dialog";
import { weatherLook } from "@/components/weather-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getT } from "@/i18n/server";
import { PLAN_COLORS } from "@/lib/constants";
import { FORECAST_DAYS_AHEAD } from "@/lib/weather";
import { dateKey, dayOfWeek, formatDate, weekdayNames, formatDateLong, formatDayRange, formatDateShort, formatTime } from "@/lib/dates";
import { tripJoinUrl } from "@/lib/join-url";
import { netBalances } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { ACTIVITY_COLORS, isActivityTag } from "@/lib/tag-meta";
import { loadTaskViews } from "@/lib/task-views";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { tripTiming } from "@/lib/trip-timing";
import { transportName } from "@/lib/transport";
import { createInvite, makeAdmin, removeMember } from "@/lib/actions/trips";
import { deleteDestination } from "@/lib/actions/destinations";
import { cn } from "@/lib/utils";

const DAY_MS = 24 * 60 * 60 * 1000;

/** A dashboard card: an icon, a title, an optional "see all" link, then its content. */
function HomeCard({
  icon,
  tone,
  title,
  href,
  linkLabel,
  className,
  children,
}: {
  icon: React.ReactNode;
  tone: string;
  title: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05]", className)}>
      <div className="flex items-center gap-3">
        <IconTile tone={tone} size="sm">
          {icon}
        </IconTile>
        <h2 className="min-w-0 flex-1 font-heading text-base font-semibold tracking-tight">{title}</h2>
        {href && linkLabel ? (
          <Link
            href={href}
            className="group/link inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {linkLabel}
            <ArrowRight className="size-3.5 transition-transform group-hover/link:translate-x-0.5 rtl:rotate-180 rtl:group-hover/link:-translate-x-0.5" />
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export default async function TripOverviewPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip, membership } = await requireTrip(tripId);
  const [t, tLabels, tTodos, tTransport] = await Promise.all([getT("trips"), getT("labels"), getT("todos"), getT("transport")]);
  const timing = tripTiming(trip.startDate, trip.endDate);
  const locale = t.locale;
  const now = new Date();
  // Plans are stored as wall-clock times, so "today" is compared by calendar day.
  const today = new Date(`${dateKey(now)}T00:00:00Z`);
  const isAdmin = membership.role === "ADMIN";

  const [members, invites, destinations, expenses, plans, activities, flights, transports, weather, bags, todoViews] =
    await Promise.all([
      acceptedMembers(tripId),
      prisma.tripInvite.findMany({ where: { tripId, status: "PENDING" }, orderBy: { createdAt: "desc" } }),
      prisma.destination.findMany({ where: { tripId }, orderBy: [{ startDate: "asc" }, { endDate: "asc" }, { sortOrder: "asc" }] }),
      prisma.expense.findMany({
        where: { tripId, OR: [{ phase: "ACTUAL" }, { phase: "PLANNED", paid: true }] },
        include: { shares: true },
      }),
      prisma.scheduleItem.findMany({
        where: { tripId, startAt: { gte: today } },
        orderBy: { startAt: "asc" },
        take: 4,
        select: { id: true, title: true, kind: true, startAt: true, allDay: true, placeName: true },
      }),
      prisma.activity.findMany({
        where: { destination: { tripId }, startAt: { gte: today } },
        orderBy: { startAt: "asc" },
        take: 4,
        select: { id: true, title: true, tags: true, startAt: true, allDay: true, destination: { select: { name: true } } },
      }),
      prisma.flight.findMany({
        where: { tripId, departAt: { gte: today } },
        orderBy: { departAt: "asc" },
        take: 4,
        select: { id: true, airline: true, flightNumber: true, fromAirport: true, toAirport: true, departAt: true },
      }),
      prisma.transport.findMany({
        where: { tripId, departAt: { gte: today } },
        orderBy: { departAt: "asc" },
        take: 4,
        select: { id: true, mode: true, operator: true, number: true, fromName: true, toName: true, departAt: true },
      }),
      prisma.weatherDay.findMany({
        where: { destination: { tripId }, date: { gte: today > trip.startDate ? today : trip.startDate } },
        orderBy: { date: "asc" },
        take: 21,
        select: {
          date: true,
          tempMin: true,
          tempMax: true,
          precipitation: true,
          windSpeed: true,
          condition: true,
          destination: { select: { id: true, name: true } },
        },
      }),
      prisma.luggage.findMany({
        where: { tripId, userId: membership.userId },
        select: { items: { select: { packed: true } } },
      }),
      loadTaskViews(tripId, membership.userId, locale),
    ]);

  // The next few things on the calendar, whatever kind they are.
  const nextUp = [
    ...plans.map((plan) => ({
      id: plan.id,
      title: plan.title,
      kind: plan.kind,
      tone: PLAN_COLORS[plan.kind as keyof typeof PLAN_COLORS] ?? "tone-slate",
      at: plan.startAt,
      allDay: plan.allDay,
      where: plan.placeName,
    })),
    ...activities.map((activity) => {
      const tag = activity.tags.find(isActivityTag);
      return {
        id: activity.id,
        title: activity.title,
        kind: "ACTIVITY",
        tone: tag ? ACTIVITY_COLORS[tag] : "tone-teal",
        at: activity.startAt!,
        allDay: activity.allDay,
        where: activity.destination.name,
      };
    }),
    ...flights.map((flight) => ({
      id: flight.id,
      title: `${flight.airline} ${flight.flightNumber}`,
      kind: "FLIGHT",
      tone: PLAN_COLORS.FLIGHT,
      at: flight.departAt,
      allDay: false,
      where: `${flight.fromAirport} → ${flight.toAirport}`,
    })),
    ...transports.map((transport) => ({
      id: transport.id,
      title: transportName(transport, tTransport),
      kind: `TRANSPORT_${transport.mode}`,
      tone: "tone-cyan",
      at: transport.departAt,
      allDay: false,
      where: [transport.fromName, transport.toName].filter(Boolean).join(" → "),
    })),
  ]
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, 4);

  const weekdays = weekdayNames(locale);
  const weekday = (date: Date) => weekdays[dayOfWeek(date, locale)];
  const dayLabel = (date: Date) => {
    const diff = Math.round((new Date(`${dateKey(date)}T00:00:00Z`).getTime() - today.getTime()) / DAY_MS);
    if (diff === 0) return t("home.today");
    if (diff === 1) return t("home.tomorrow");
    return `${weekday(date)}, ${formatDateShort(date, locale)}`;
  };

  // One forecast per day: the first destination listed for that date.
  const forecast = [...new Map(weather.map((day) => [dateKey(day.date), day])).values()].slice(0, 7);
  // With stops but no forecast: too far ahead, already over, or simply not loaded yet.
  const weatherGap =
    destinations.length === 0
      ? "none"
      : destinations.every((destination) => destination.endDate < today)
        ? "past"
        : (destinations[0].startDate.getTime() - today.getTime()) / DAY_MS > FORECAST_DAYS_AHEAD
          ? "later"
          : "notLoaded";

  // Your own open to-dos, soonest first (loadTaskViews sorts them).
  const myOpenTasks = todoViews.tasks.filter((task) => task.canTick && !task.done);
  const items = bags.flatMap((bag) => bag.items);
  const packed = items.filter((item) => item.packed).length;

  const balances = netBalances(
    expenses.map((expense) => ({
      paidById: expense.paidById,
      amountInBase: Number(expense.amountInBase),
      fxRate: Number(expense.fxRate),
      shares: expense.shares.map((share) => ({ userId: share.userId, amount: Number(share.amount) })),
    })),
  );
  const myNet = balances.find((row) => row.userId === membership.userId)?.net ?? 0;

  const dateHint = t("overview.dateHint", {
    start: formatDateLong(trip.startDate, locale),
    end: formatDateLong(trip.endDate, locale),
  });
  const base = `/trips/${tripId}`;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
      {timing.state === "now" ? (
        <TodayCard tripId={tripId} userId={membership.userId} day={timing.day} totalDays={timing.totalDays} />
      ) : null}
      <HomeCard
        icon={<CalendarClock />}
        tone="tone-sky"
        title={t("home.nextUp")}
        href={`${base}/schedule`}
        linkLabel={t("home.seeSchedule")}
        className="lg:col-span-4"
      >
        {nextUp.length === 0 ? (
          <div className="flex flex-1 flex-col items-start gap-3 rounded-2xl bg-surface p-4">
            <p className="text-sm text-muted-foreground">{t("home.nextUpEmpty")}</p>
            <Button nativeButton={false} size="sm" render={<Link href={`${base}/schedule`} />}>
              <Plus />
              {t("home.addPlans")}
            </Button>
          </div>
        ) : (
          <ol className="grid grid-cols-[minmax(0,1fr)] gap-2">
            {nextUp.map((item, index) => (
              <li
                key={item.id}
                style={{ "--i": index } as React.CSSProperties}
                className="stagger flex min-w-0 animate-fade-up items-center gap-3 rounded-2xl bg-surface p-3"
              >
                <IconTile tone={item.tone}>
                  <KindIcon kind={item.kind} />
                </IconTile>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium"><bdi>{item.title}</bdi></p>
                  {item.where ? <p className="truncate text-sm text-muted-foreground"><bdi>{item.where}</bdi></p> : null}
                </div>
                <div className="shrink-0 text-end">
                  <p className={cn("text-sm font-medium", index === 0 && "text-primary")}>{dayLabel(item.at)}</p>
                  {item.allDay ? null : <p className="text-sm text-muted-foreground tabular-nums">{formatTime(item.at)}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </HomeCard>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
        <HomeCard icon={<Luggage />} tone="tone-violet" title={t("home.packing")} href={`${base}/packing`} linkLabel={items.length ? t("home.startPacking") : undefined}>
          {items.length === 0 ? (
            <div className="grid place-items-start gap-3">
              <p className="text-sm text-muted-foreground">{t("home.packingEmpty")}</p>
              <Button nativeButton={false} size="sm" variant="outline" render={<Link href={`${base}/packing`} />}>
                {t("home.startPacking")}
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <ProgressRing value={packed / items.length} size={64} stroke={7}>
                <span className="text-sm font-semibold tabular-nums">{Math.round((packed / items.length) * 100)}%</span>
              </ProgressRing>
              <p className="text-sm text-muted-foreground">{t("home.packed", { done: packed, total: items.length })}</p>
            </div>
          )}
        </HomeCard>

        <HomeCard
          icon={<ListChecks />}
          tone="tone-fuchsia"
          title={tTodos("home.title")}
          href={`${base}/todos`}
          linkLabel={todoViews.tasks.length ? tTodos("home.seeAll") : undefined}
        >
          {todoViews.tasks.length === 0 ? (
            <div className="grid place-items-start gap-3">
              <p className="text-sm text-muted-foreground">{tTodos("home.empty")}</p>
              <Button nativeButton={false} size="sm" variant="outline" render={<Link href={`${base}/todos`} />}>
                {tTodos("home.add")}
              </Button>
            </div>
          ) : myOpenTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tTodos("home.allDone")}</p>
          ) : (
            <ul className="grid gap-2">
              {myOpenTasks.slice(0, 3).map((task) => (
                <li key={task.id} className="flex min-w-0 items-start gap-2.5 rounded-2xl bg-surface px-3 py-2">
                  <BellRing
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      task.status === "overdue" ? "text-destructive" : task.status === "today" ? "text-primary" : "text-muted-foreground",
                    )}
                    aria-hidden
                  />
                  <span className="grid min-w-0 flex-1">
                    <span className="text-sm font-medium break-words">
                      <bdi>{task.title}</bdi>
                    </span>
                    <span
                      className={cn(
                        "text-xs",
                        task.status === "overdue" ? "text-destructive" : task.status === "today" ? "font-semibold text-primary" : "text-muted-foreground",
                      )}
                    >
                      {task.dueLabel == null
                        ? tTodos("status.none")
                        : task.status === "overdue"
                          ? tTodos("status.overdue", { date: task.dueLabel })
                          : task.status === "today"
                            ? tTodos("status.today")
                            : tTodos("status.upcoming", { date: task.dueLabel })}
                    </span>
                  </span>
                </li>
              ))}
              {myOpenTasks.length > 3 ? (
                <li className="px-1 text-xs text-muted-foreground">{tTodos("home.more", { count: myOpenTasks.length - 3 })}</li>
              ) : null}
            </ul>
          )}
        </HomeCard>

        <HomeCard icon={<Wallet />} tone="tone-emerald" title={t("home.balance")} href={`${base}/money`} linkLabel={t("home.seeMoney")}>
          <div className="grid gap-0.5">
            <p className="text-sm text-muted-foreground">
              {myNet > 0.004 ? t("home.owed") : myNet < -0.004 ? t("home.owe") : t("home.settled")}
            </p>
            <p
              className={cn(
                "font-heading text-2xl font-semibold tabular-nums",
                myNet > 0.004 ? "text-success" : myNet < -0.004 ? "text-destructive" : "text-foreground",
              )}
            >
              <bdi dir="ltr">
                {myNet > 0.004 ? "+" : myNet < -0.004 ? "−" : ""}
                <Money amount={Math.abs(myNet)} currency={trip.baseCurrency} />
              </bdi>
            </p>
          </div>
        </HomeCard>
      </div>

      <HomeCard
        icon={<CloudSun />}
        tone="tone-cyan"
        title={t("home.weather")}
        href={`${base}/weather`}
        linkLabel={forecast.length ? t("home.seeWeather") : undefined}
        className="lg:col-span-6"
      >
        {forecast.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {weatherGap === "none"
              ? t.rich("overview.noDestinations", {
                  link: (chunks) => (
                    <Link href={`${base}/map`} className="font-medium text-primary underline-offset-4 hover:underline">
                      {chunks}
                    </Link>
                  ),
                })
              : weatherGap === "notLoaded"
                ? t.rich("homeWeather.notLoaded", {
                    link: (chunks) => (
                      <Link href={`${base}/weather`} className="font-medium text-primary underline-offset-4 hover:underline">
                        {chunks}
                      </Link>
                    ),
                  })
                : t(`homeWeather.${weatherGap}`)}
          </p>
        ) : (
          <ol className="scrollbar-none relative -mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 [mask-image:linear-gradient(to_right,transparent,black_1.25rem,black_calc(100%-1.25rem),transparent)] sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0 sm:[mask-image:none]">
            {forecast.map((day) => {
              const look = weatherLook(day.condition);
              return (
                // Each day opens in full, as on the weather page; its scene moves while hovered or focused.
                <li key={dateKey(day.date)} className="flex min-w-[5.5rem] shrink-0 snap-start">
                  <WeatherDayDialog
                    destinationId={day.destination.id}
                    place={day.destination.name}
                    dateKey={formatDate(day.date)}
                    dateLabel={formatDateLong(day.date, locale)}
                    summary={{
                      tempMax: day.tempMax,
                      tempMin: day.tempMin,
                      precipitation: day.precipitation,
                      windSpeed: day.windSpeed,
                      condition: day.condition,
                    }}
                    className={cn("grid justify-items-center gap-1 rounded-2xl px-2 py-3 text-center", look.panel)}
                  >
                    <span className="text-xs font-medium">{weekday(day.date)}</span>
                    <WeatherArt condition={day.condition} animate="hover" className="size-9" />
                    <span className="sr-only">{tLabels(`weather.${day.condition}` as "weather.Clear")}</span>
                    <span dir="ltr" className="text-sm font-semibold tabular-nums">{Math.round(day.tempMax)}°</span>
                    <span dir="ltr" className="text-xs tabular-nums opacity-70">{Math.round(day.tempMin)}°</span>
                  </WeatherDayDialog>
                </li>
              );
            })}
          </ol>
        )}
      </HomeCard>

      <HomeCard icon={<Users />} tone="tone-orange" title={t("overview.travelers")} className="lg:col-span-3">
        <ul className="grid gap-2">
          {members.map((member) => (
            <li key={member.id} className="flex items-center justify-between gap-3 rounded-2xl bg-surface p-2.5 ps-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <MemberTag userId={member.userId} name={member.user.name} imageKey={member.user.imageKey} className="shrink-0" />
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                {member.role === "ADMIN" ? <Badge variant="secondary">{t("roles.admin")}</Badge> : null}
                {isAdmin && member.role !== "ADMIN" ? (
                  <MemberMenu
                    name={member.user.name ?? member.user.email}
                    makeAdmin={makeAdmin.bind(null, tripId, member.userId)}
                    remove={removeMember.bind(null, tripId, member.userId)}
                  />
                ) : null}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-2 sm:grid-cols-2">
          <ShareJoinLinkButton name={trip.name} url={tripJoinUrl(trip.joinToken)} label={t("overview.shareJoinLink")} />
          {isAdmin ? (
            <FormDialog
              title={t("overview.inviteTitle")}
              description={t("overview.inviteDescription")}
              triggerLabel={t("overview.inviteTrigger")}
              icon={<UserPlus />}
              triggerVariant="outline"
              triggerClassName="w-full"
            >
              <ActionForm action={createInvite.bind(null, tripId)} submitLabel={t("overview.inviteSubmit")} submitIcon={<UserPlus />}>
                <Field label={t("overview.theirEmail")}>
                  <Input name="email" type="email" placeholder={t("overview.emailPlaceholder")} dir="ltr" required />
                </Field>
              </ActionForm>
            </FormDialog>
          ) : null}
        </div>
        {isAdmin && invites.length > 0 ? (
          <div className="grid gap-1 text-xs text-muted-foreground">
            {invites.map((invite) => (
              <p key={invite.id} className="break-all">
                {t("overview.pendingInvite", { email: invite.email, link: `/invite/${invite.token}` })}
              </p>
            ))}
          </div>
        ) : null}
      </HomeCard>

      <HomeCard icon={<MapPinned />} tone="tone-teal" title={t("home.route")} className="lg:col-span-3">
        {destinations.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t.rich("overview.noDestinations", {
              link: (chunks) => (
                <Link href={`${base}/map`} className="font-medium text-primary underline-offset-4 hover:underline">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        ) : (
          <ol className="relative grid gap-2 text-sm before:absolute before:inset-y-4 before:start-[1.0625rem] before:w-0.5 before:rounded-full before:bg-border">
            {destinations.map((destination, index) => (
              <li key={destination.id} className="relative flex items-start gap-3">
                <span className="relative z-10 mt-2.5 grid size-[2.125rem] shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-4 ring-card">
                  {index + 1}
                </span>
                <ul className="min-w-0 flex-1">
                  <DestinationRow
                    tripId={tripId}
                    // The trip's dates above already carry the years.
                    dates={formatDayRange(destination.startDate, destination.endDate, locale)}
                    dateHint={dateHint}
                    remove={deleteDestination.bind(null, tripId, destination.id)}
                    destination={{
                      id: destination.id,
                      name: destination.name,
                      address: destination.address,
                      placeId: destination.placeId,
                      lat: destination.lat,
                      lng: destination.lng,
                      startDate: formatDate(destination.startDate),
                      endDate: formatDate(destination.endDate),
                      notes: destination.notes,
                    }}
                  />
                </ul>
              </li>
            ))}
          </ol>
        )}
      </HomeCard>
    </div>
  );
}
