import { BedDouble, Car, ExternalLink, ListChecks, Loader2, Plane, Sparkles, Ticket, Wallet } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { AskAssistantForm, AssistantPoller, DismissButton, PrefillButton, ProposalChanges } from "@/components/trip-assistant";
import { getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import { tripSnapshot } from "@/lib/actions/assistant";
import type { AssistantProgress } from "@/lib/assistant-agent";
import { AssistantOperation, tripGaps, type TripGap } from "@/lib/assistant";
import { formatDateLong, formatDateRange, formatDateTimeRange, parseDate, parseDateTime } from "@/lib/dates";
import { plannerConfigured } from "@/lib/planner-agent";
import { runIsStale } from "@/lib/planner";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { cn, formatMoney } from "@/lib/utils";
import type { Locale } from "@/i18n/config";

const OP_LOOK: Record<AssistantOperation["op"], { icon: typeof Plane; tone: string }> = {
  addStay: { icon: BedDouble, tone: "tone-violet" },
  addFlight: { icon: Plane, tone: "tone-sky" },
  addTransport: { icon: Car, tone: "tone-amber" },
  addActivity: { icon: Ticket, tone: "tone-emerald" },
  addTask: { icon: ListChecks, tone: "tone-fuchsia" },
  addBudgetRow: { icon: Wallet, tone: "tone-lime" },
};

export default async function AssistantPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  await requireTrip(tripId);
  const t = await getT("assistant");
  const locale = t.locale;
  const [snapshot, requests] = await Promise.all([
    tripSnapshot(tripId),
    prisma.assistantRequest.findMany({
      where: { tripId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { run: { select: { progress: true } }, user: { select: { name: true } } },
    }),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const gaps = snapshot ? tripGaps(snapshot, today) : [];
  const configured = plannerConfigured();
  const running = requests.some((request) => request.status === "RUNNING" && !runIsStale(request.createdAt));

  return (
    <div className="grid gap-6">
      {running ? <AssistantPoller /> : null}
      <PageHeader title={t("title")} description={t("description")} />

      <section aria-labelledby="missing-title" className="rounded-xl border bg-card p-4 shadow-xs">
        <h2 id="missing-title" className="mb-3 text-sm font-semibold">
          {t("missing.title")}
        </h2>
        {gaps.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("missing.none")}</p>
        ) : (
          <div className="grid gap-3">
            <ul className="grid gap-1.5 text-sm">
              {gaps.map((gap, index) => (
                <li key={index} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden />
                  <span>{gapText(gap, t, locale)}</span>
                </li>
              ))}
            </ul>
            {configured ? (
              <div>
                <PrefillButton text={t("missing.askText")}>
                  <Sparkles aria-hidden />
                  {t("missing.ask")}
                </PrefillButton>
              </div>
            ) : null}
          </div>
        )}
      </section>

      <section className="rounded-xl border bg-card p-4 shadow-xs">
        {configured ? null : <p className="mb-3 text-sm text-muted-foreground">{t("ask.notConfigured")}</p>}
        <AskAssistantForm tripId={tripId} disabled={!configured} />
      </section>

      {requests.length > 0 ? (
        <section aria-labelledby="requests-title" className="grid gap-3">
          <h2 id="requests-title" className="text-sm font-semibold">
            {t("requests.title")}
          </h2>
          {requests.map((request) => {
            const operations = AssistantOperation.array().safeParse(request.operations);
            const ops = operations.success ? operations.data : [];
            const stale = request.status === "RUNNING" && runIsStale(request.createdAt);
            return (
              <article key={request.id} className={cn("grid gap-3 rounded-xl border bg-card p-4 shadow-xs", request.status === "DISCARDED" && "opacity-60")}>
                <header className="grid gap-0.5">
                  <p className="font-medium">{request.request}</p>
                  <p className="text-xs text-muted-foreground">
                    {[request.user.name, formatDateLong(request.createdAt, locale)].filter(Boolean).join(" · ")}
                  </p>
                </header>
                {request.status === "RUNNING" && !stale ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    {progressText(request.run?.progress as AssistantProgress | null, t)}
                  </p>
                ) : null}
                {request.status === "FAILED" || stale ? <p className="text-sm text-muted-foreground">{t(stale ? "status.stale" : "status.failed")}</p> : null}
                {request.summary ? <p className="text-sm whitespace-pre-line">{plainText(request.summary)}</p> : null}
                {request.status === "DISCARDED" ? <p className="text-xs text-muted-foreground">{t("status.discarded")}</p> : null}
                {(request.status === "READY" || request.status === "APPLIED") && ops.length > 0 ? (
                  <ProposalChanges requestId={request.id} applied={request.applied} items={ops.map((op, index) => <OperationView key={index} op={op} t={t} locale={locale} />)} />
                ) : null}
                {request.status === "READY" && ops.length === 0 ? (
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">{t("actions.adviceOnly")}</p>
                    <DismissButton requestId={request.id} />
                  </div>
                ) : null}
              </article>
            );
          })}
        </section>
      ) : null}
    </div>
  );
}

/** The answer without markdown marks the model may still add: **bold**, __bold__, # headings. */
const plainText = (text: string) => text.replace(/\*\*|__/g, "").replace(/^#+\s*/gm, "");

function progressText(progress: AssistantProgress | null, t: Translator<"assistant">) {
  if (progress?.stage === "writing") return t("status.writing");
  const query = progress?.searches.at(-1);
  if (progress?.stage === "searching" && query) return t("status.searching", { query });
  return t("status.thinking");
}

function gapText(gap: TripGap, t: Translator<"assistant">, locale: Locale) {
  const day = (value: string) => formatDateLong(parseDate(value)!, locale);
  switch (gap.kind) {
    case "nights": {
      // The nights run up to the morning of `to`, so the last night is the day before.
      const last = new Date(parseDate(gap.to)!.getTime() - 86_400_000);
      return t("missing.nights", { range: formatDateRange(parseDate(gap.from)!, last, locale) });
    }
    case "fromAirport":
      return t("missing.fromAirport", { airport: gap.airport, flight: gap.flight, date: day(gap.date) });
    case "toAirport":
      return t("missing.toAirport", { airport: gap.airport, flight: gap.flight, date: day(gap.date) });
    case "unbooked":
      return t("missing.unbooked", { count: gap.count, days: gap.days });
    case "insurance":
      return t("missing.insurance");
  }
}

function OperationView({ op, t, locale }: { op: AssistantOperation; t: Translator<"assistant">; locale: Locale }) {
  const look = OP_LOOK[op.op];
  const Icon = look.icon;
  const price = "price" in op && op.price ? formatMoney(op.price.amount, op.price.currency, locale) : null;
  const url = "url" in op ? op.url : undefined;
  let title = "";
  let detail: string | null = null;
  switch (op.op) {
    case "addStay":
      title = op.place ? `${op.name}, ${op.place}` : op.name;
      detail = formatDateTimeRange(parseDateTime(op.checkIn)!, parseDateTime(op.checkOut)!, locale);
      break;
    case "addFlight":
      title = `${op.airline} ${op.flightNumber} · ${op.fromAirport} → ${op.toAirport}`;
      detail = formatDateTimeRange(parseDateTime(op.departAt)!, parseDateTime(op.arriveAt)!, locale);
      break;
    case "addTransport":
      title = [op.operator, op.toName ? `${op.fromName} → ${op.toName}` : op.fromName].filter(Boolean).join(" · ");
      detail = formatDateTimeRange(parseDateTime(op.departAt)!, parseDateTime(op.arriveAt)!, locale);
      break;
    case "addActivity":
      title = `${op.title} · ${op.destination}`;
      detail = op.date ? [formatDateLong(parseDate(op.date)!, locale), op.time].filter(Boolean).join(", ") : null;
      break;
    case "addTask":
      title = op.title;
      detail = [op.daysBefore === 0 ? t("ops.dueFirstDay") : t("ops.due", { count: op.daysBefore }), op.forEveryone ? t("ops.forEveryone") : null].filter(Boolean).join(" · ");
      break;
    case "addBudgetRow":
      title = op.label;
      detail = formatMoney(op.amount, op.currency, locale);
      break;
  }
  const why = "why" in op ? op.why : op.op === "addTask" || op.op === "addBudgetRow" ? op.note : undefined;
  return (
    <span className="flex gap-3">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:text-[var(--tone-icon)]", look.tone)} aria-hidden>
        <Icon className="size-4" />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-medium">
            <span className="sr-only">{t(`ops.${op.op}`)}: </span>
            {title}
          </span>
          {price ? <span className="text-sm tabular-nums">{price}</span> : null}
        </span>
        {detail ? <span className="text-xs text-muted-foreground">{detail}</span> : null}
        {why ? <span className="text-sm text-muted-foreground">{why}</span> : null}
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 text-xs text-primary hover:underline">
            {t("ops.open")} <ExternalLink className="size-3" aria-hidden />
          </a>
        ) : null}
      </span>
    </span>
  );
}
