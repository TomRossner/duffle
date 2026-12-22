import { ArrowLeft, ArrowRight, BedDouble, CalendarSearch, Car, ExternalLink, Loader2, Plane, PlaneLanding, PlaneTakeoff, Sparkles, Ticket, TrainFront, Bus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { CreateTripFromPlanButton, PlanPoller, RetryPlanButton } from "@/components/plan-actions";
import { Approx, PlanCarousel } from "@/components/plan-carousel";
import { PlanProgressSteps } from "@/components/plan-progress";
import { webSearchConfigured } from "@/lib/planner-agent";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import { formatDateLong, formatDateRange } from "@/lib/dates";
import { convertToBase } from "@/lib/fx";
import { bookingSearchUrl, legDirections, isKnownHost, lineTotal, nightsBetween, PlanOption, runIsStale, travelerCount, TripBrief, type LineCategory, type PlanLine, type PlanProgress } from "@/lib/planner";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";
import { airlineHost } from "@/lib/airline-sites";
import { cn, formatMoney } from "@/lib/utils";

const ICONS: Record<LineCategory, React.ComponentType<{ className?: string }>> = {
  flight: Plane,
  stay: BedDouble,
  car: Car,
  transfer: Bus,
  train: TrainFront,
  extra: Ticket,
  other: Sparkles,
};

/** Each kind of line in the colour it has on the trip's schedule: flights sky, stays violet, transfers amber. */
const TONES: Record<LineCategory, string> = {
  flight: "tone-sky",
  stay: "tone-violet",
  transfer: "tone-amber",
  car: "tone-orange",
  train: "tone-cyan",
  extra: "tone-emerald",
  other: "tone-slate",
};

/** The site a link goes to, for its icon: "booking.com" from "https://www.booking.com/hotel/…". */
function siteHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

const day = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

/** The option's total in the brief's currency, and whether some lines had no price or couldn't convert. */
async function optionTotal(option: PlanOption, brief: TripBrief) {
  const travelers = travelerCount(brief);
  let total = 0;
  let partial = false;
  let priced = 0;
  // Any estimate in it makes the total an estimate too.
  let estimated = false;
  for (const line of option.lines) {
    const amount = lineTotal(line, travelers);
    if (amount == null || !line.price) {
      if (!line.priceIncluded) partial = true;
      continue;
    }
    const converted = await convertToBase(amount, line.price.currency, brief.budget.currency);
    if ("amountInBase" in converted) {
      total += converted.amountInBase;
      priced += 1;
      if (line.price.kind === "estimate") estimated = true;
    } else partial = true;
  }
  return { total, partial, priced, estimated };
}

export default async function PlanPage({ params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  const t = await getT("planner");
  const user = await requireUser();
  const plan = await prisma.tripPlan.findFirst({
    where: { id: planId, ownerId: user.id },
    include: { runs: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!plan) notFound();
  const brief = TripBrief.safeParse(plan.brief);
  if (!brief.success) notFound();
  const run = plan.runs[0];
  // A run that never finished (the server restarted mid-run) counts as failed after a few minutes.
  const stale = Boolean(run && run.ms === 0 && runIsStale(run.createdAt));
  const running = Boolean(run && run.ms === 0 && !stale);
  const failed = !running && Boolean(run?.error || stale);
  const options = (Array.isArray(plan.options) ? plan.options : [])
    .map((option) => PlanOption.safeParse(option))
    .flatMap((parsed) => (parsed.success ? [parsed.data] : []));
  const totals = await Promise.all(options.map((option) => optionTotal(option, brief.data)));
  const travelers = travelerCount(brief.data);
  const currency = brief.data.budget.currency;
  const money = (amount: number) => formatMoney(amount, currency, t.locale);
  // Whole amounts for the plan switcher, where space is tight on a phone.
  const roundMoney = new Intl.NumberFormat(t.locale, { style: "currency", currency, maximumFractionDigits: 0 });

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader
        title={t("plan.title")}
        description={t("plan.summary", { travelers: String(travelers), origin: brief.data.origin })}
        actions={
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/trips/plan?from=${plan.id}`} />}>
            <ArrowLeft className="rtl:rotate-180" />
            {t("plan.back")}
          </Button>
        }
      />

      {running ? (
        <div role="status" className="grid justify-items-center gap-3 rounded-3xl bg-card p-8 text-center shadow-soft ring-1 ring-foreground/[0.05]">
          <PlanPoller />
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="font-heading text-lg font-semibold">{t("plan.planning")}</p>
          <p className="max-w-md text-sm text-muted-foreground">{t("plan.planningHint")}</p>
          <PlanProgressSteps
            progress={(run?.progress as PlanProgress | null) ?? null}
            brief={brief.data}
            searchOn={webSearchConfigured()}
            t={t}
          />
        </div>
      ) : null}

      {failed ? (
        <div className="grid gap-3 rounded-2xl bg-secondary/60 p-4 text-sm">
          <p>{t("plan.failed")}</p>
          {plan.tripId ? null : <RetryPlanButton planId={plan.id} />}
        </div>
      ) : null}

      {!running && options.length === 0 ? <p className="text-muted-foreground">{t("plan.empty")}</p> : null}

      {plan.tripId ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-secondary/60 p-4 text-sm">
          <span>{t("plan.used")}</span>
          <Button size="sm" nativeButton={false} render={<Link href={`/trips/${plan.tripId}`} />}>
            {t("plan.openTrip")}
          </Button>
        </div>
      ) : null}

      {!running && options.length > 0 ? (
        <PlanCarousel
          labels={options.map((option, index) => ({
            tier: t(`plan.tiers.${option.tier}`),
            title: option.title,
            total: totals[index].priced > 0 ? roundMoney.format(totals[index].total) : null,
            place: option.forPlace ?? option.places[0]?.name,
            approx: totals[index].estimated,
          }))}
          slides={options.map((option, index) => {
            const { total, partial, priced, estimated } = totals[index];
            const nights = nightsBetween(option.startDate, option.endDate);
            return (
              <section key={index} aria-labelledby={`option-${index}`} className="grid gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div className="grid gap-1">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">{t(`plan.tiers.${option.tier}`)}</span>
                    <h2 id={`option-${index}`} className="font-heading text-xl font-semibold">
                      <bdi>{option.title}</bdi>
                    </h2>
                    <p className="text-sm text-muted-foreground">{option.pitch}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateRange(day(option.startDate), day(option.endDate), t.locale)} · {t("plan.nights", { count: String(nights) })}
                    </p>
                  </div>
                  <div className="grid justify-items-end text-end">
                    {priced > 0 ? (
                      <>
                        <span className="font-heading text-2xl font-semibold tabular-nums">
                          <Approx show={estimated} />
                          {money(total)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          <Approx show={estimated} />
                          {t("plan.perPerson", { amount: money(total / travelers) })}
                        </span>
                        {partial ? <span className="text-xs text-muted-foreground">{t("plan.partial")}</span> : null}
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">{t("plan.noPrice")}</span>
                    )}
                  </div>
                </header>
                <ul className="grid gap-2">
                  {planBlocks(option).map((block, blockIndex) =>
                    block.kind === "legs" ? (
                      <LegsCard key={blockIndex} category={block.category} legs={block.legs} travelers={travelers} t={t} />
                    ) : (
                      <PlanLineRow key={blockIndex} line={block.line} travelers={travelers} group={brief.data} t={t} />
                    ),
                  )}
                </ul>
                {plan.tripId ? null : (
                  <div className="flex justify-end">
                    <CreateTripFromPlanButton planId={plan.id} index={index} />
                  </div>
                )}
              </section>
            );
          })}
        />
      ) : null}

      {options.length > 0 && !running ? <p className="text-xs text-muted-foreground">{t("plan.disclaimer")}</p> : null}

      {!running && !failed && !plan.tripId ? <RetryPlanButton planId={plan.id} /> : null}
    </div>
  );
}

/** Kinds of line that go there and back, so they share one card. */
const LEG_KINDS = ["flight", "transfer"] as const;
type LegKind = (typeof LEG_KINDS)[number];
type Leg = { line: PlanLine; direction: "outbound" | "return" };
type PlanBlock = { kind: "line"; line: PlanLine } | { kind: "legs"; category: LegKind; legs: Leg[] };

const isLegKind = (category: LineCategory): category is LegKind => (LEG_KINDS as readonly string[]).includes(category);

/** Cards in the order of the trip itself: getting there, from the airport, where you sleep, then the rest. */
const ORDER: Record<LineCategory, number> = { flight: 0, train: 1, transfer: 2, car: 3, stay: 4, extra: 5, other: 6 };

/** The plan's lines as shown: all flights in one card, all transfers in another, in trip order (ORDER). */
function planBlocks(option: PlanOption): PlanBlock[] {
  const groups = new Map(LEG_KINDS.map((category) => [category, { directions: legDirections(option, category), legs: [] as Leg[] }]));
  const blocks: PlanBlock[] = [];
  for (const line of option.lines) {
    if (!isLegKind(line.category)) {
      blocks.push({ kind: "line", line });
      continue;
    }
    const group = groups.get(line.category)!;
    if (group.legs.length === 0) blocks.push({ kind: "legs", category: line.category, legs: group.legs });
    group.legs.push({ line, direction: group.directions[group.legs.length] });
  }
  // Kinds in trip order; lines of one kind (two stays) keep the planner's order, which sort keeps.
  blocks.sort((a, b) => ORDER[a.kind === "legs" ? a.category : a.line.category] - ORDER[b.kind === "legs" ? b.category : b.line.category]);
  // Way there first, then the way back, each in time order.
  for (const { legs } of groups.values()) {
    legs.sort((a, b) => (a.direction === b.direction ? (a.line.start ?? "").localeCompare(b.line.start ?? "") : a.direction === "outbound" ? -1 : 1));
  }
  return blocks;
}

/** One kind's lines there and back in one card: the way there, a divider, then the way back. */
function LegsCard({ category, legs, travelers, t }: { category: LegKind; legs: Leg[]; travelers: number; t: Translator<"planner"> }) {
  const Icon = ICONS[category];
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-surface p-3">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:text-[var(--tone-icon)]", TONES[category])} title={t(`plan.categories.${category}`)}>
        <Icon className={cn("size-4", category === "flight" && "rtl:-scale-x-100")} />
      </span>
      <div className="grid min-w-0 flex-1 divide-y divide-foreground/10">
        {legs.map(({ line, direction }, index) => {
          const DirectionIcon = category === "flight" ? (direction === "outbound" ? PlaneTakeoff : PlaneLanding) : direction === "outbound" ? ArrowRight : ArrowLeft;
          return (
            <div key={index} className="grid gap-1 py-3 first:pt-0 last:pb-0">
              <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase", direction === "outbound" ? "text-primary" : "text-info")}>
                <DirectionIcon className="size-3.5 rtl:-scale-x-100" aria-hidden />
                {t(category === "flight" ? `plan.${direction}` : `plan.${direction}Ride`)}
                {line.start ? <span className="font-normal tracking-normal normal-case text-muted-foreground">· {formatDateLong(day(line.start), t.locale)}</span> : null}
              </span>
              <LineDetails line={line} travelers={travelers} t={t} />
            </div>
          );
        })}
      </div>
    </li>
  );
}

type Group = Pick<TripBrief, "adults" | "childAges">;

function PlanLineRow({ line, travelers, group, t }: { line: PlanLine; travelers: number; group?: Group; t: Translator<"planner"> }) {
  const Icon = ICONS[line.category];
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-surface p-3">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:text-[var(--tone-icon)]", TONES[line.category])} title={t(`plan.categories.${line.category === "other" ? "misc" : line.category}`)}>
        <Icon className="size-4" />
      </span>
      <LineDetails line={line} travelers={travelers} group={group} t={t} />
    </li>
  );
}

/** A line's title and price, why it was picked, and its links. */
function LineDetails({ line, travelers, group, t }: { line: PlanLine; travelers: number; group?: Group; t: Translator<"planner"> }) {
  const amount = lineTotal(line, travelers);
  // Nothing here checks a stay's rooms, so a stay says so and offers the place's other stays for the same nights.
  const otherStays =
    line.category === "stay" && group && line.place && line.start && line.end
      ? bookingSearchUrl(line.place, line.start.slice(0, 10), line.end.slice(0, 10), group.adults, group.childAges)
      : null;
  // A flight shows its airline's logo even when the link is a flight search; anything else, its site's.
  const logoHost = (line.category === "flight" ? airlineHost(line) : null) ?? siteHost(line.url);
  return (
      <div className="grid min-w-0 flex-1 gap-0.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-medium">
            <bdi>{line.title}</bdi>
          </span>
          {amount != null && line.price ? (
            <span className="text-sm font-medium tabular-nums">
              <Approx show={line.price.kind === "estimate"} />
              {formatMoney(amount, line.price.currency, t.locale)}
            </span>
          ) : line.priceIncluded ? (
            <span className="text-xs text-muted-foreground">{t("plan.included")}</span>
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground">{line.why}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <a href={line.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
            {logoHost ? (
              // eslint-disable-next-line @next/next/no-img-element -- a 16px icon from our own route; next/image adds nothing here
              <img src={`/api/site-icon?host=${encodeURIComponent(logoHost)}`} alt="" width={16} height={16} loading="lazy" className="size-4 shrink-0 rounded-[3px] bg-white object-contain" />
            ) : null}
            {line.provider}
            <ExternalLink className="size-3" />
          </a>
          {line.price ? <span>{line.price.kind === "found" ? t("plan.found") : t("plan.estimate")}</span> : null}
          {line.price?.sourceUrl ? (
            <a href={line.price.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="hover:underline">
              {t("plan.source")}
            </a>
          ) : null}
          {isKnownHost(line.url) ? null : <span>{t("plan.unverified")}</span>}
        </div>
        {line.category === "flight" && !line.flightNumber ? (
          <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarSearch className="size-3.5 shrink-0" aria-hidden />
            {t("plan.scheduleUnchecked")}
          </p>
        ) : null}
        {otherStays ? (
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <CalendarSearch className="size-3.5 shrink-0" aria-hidden />
            <span>{t("plan.availability")}</span>
            <a href={otherStays} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
              {t("plan.otherStays", { place: line.place ?? "" })}
              <ExternalLink className="size-3" />
            </a>
          </p>
        ) : null}
      </div>
  );
}
