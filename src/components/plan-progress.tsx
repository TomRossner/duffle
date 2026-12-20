import { Check, Circle, Loader2 } from "lucide-react";
import { CyclingChips } from "@/components/cycling-chips";
import type { Translator } from "@/i18n/translate";
import type { LineCategory, PlanProgress, Purpose, TripBrief } from "@/lib/planner";
import { cn } from "@/lib/utils";

type StepState = "done" | "now" | "later";

function Step({ state, title, children }: { state: StepState; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full",
          state === "done" && "bg-primary text-primary-foreground",
          state === "now" && "bg-secondary text-primary",
          state === "later" && "text-muted-foreground/50",
        )}
        aria-hidden
      >
        {state === "done" ? <Check className="size-3.5" /> : state === "now" ? <Loader2 className="size-3.5 animate-spin" /> : <Circle className="size-3" />}
      </span>
      <div className={cn("grid min-w-0 gap-1.5 pb-1", state === "later" && "text-muted-foreground")}>
        <span className={cn("text-sm leading-6", state === "now" && "font-semibold")}>{title}</span>
        {children}
      </div>
    </li>
  );
}

/** The kind of part as the waiting screen names it: flights, stays, getting around, or the purpose's extras. */
function partKey(category: LineCategory, purpose: Purpose) {
  if (category === "flight") return "progress.parts.flight";
  if (category === "stay") return "progress.parts.stay";
  if (category === "car" || category === "transfer" || category === "train") return "progress.parts.around";
  if (purpose === "ski") return "progress.parts.ski";
  if (purpose === "event" || purpose === "gathering") return "progress.parts.event";
  return "progress.parts.extra";
}

/** What the planner weighs for this brief, named from the brief itself. */
function weighing(brief: TripBrief, t: Translator<"planner">) {
  const items = [t("progress.looking.flights", { origin: brief.origin })];
  if (brief.dates.kind === "flexible") items.push(t("progress.looking.dates"));
  items.push(brief.places.length > 0 ? t("progress.looking.stays", { place: brief.places.join(", ") }) : t("progress.looking.places"));
  items.push(t("progress.looking.around"));
  if (brief.purpose === "ski") items.push(t("progress.parts.ski"));
  if (brief.purpose === "event" && brief.event) items.push(t("progress.looking.event", { event: brief.event.name }));
  if (brief.budget.kind !== "tiers") items.push(t("progress.looking.budget"));
  return items;
}

/**
 * What the planner is doing, as steps: weighing the options (what it looks at, named from the brief),
 * searching (with each search), each plan as it is saved, and the plan being put together now.
 * Rendered on the server; the page reloads it every few seconds while the run goes on.
 */
export function PlanProgressSteps({
  progress,
  brief,
  searchOn,
  t,
}: {
  progress: PlanProgress | null;
  brief: TripBrief;
  searchOn: boolean;
  t: Translator<"planner">;
}) {
  const stage = progress?.stage ?? "thinking";
  const plans = progress?.plans ?? [];
  const searches = progress?.searches ?? [];
  const next = plans.length + 1;
  const expected = progress?.expected ?? (brief.places.length > 0 ? brief.places.length * 3 : 3);

  return (
    <ol className="grid w-full max-w-md gap-3 text-start">
      <Step state={stage === "thinking" ? "now" : "done"} title={t("progress.weighing")}>
        <CyclingChips items={weighing(brief, t)} active={stage === "thinking"} />
      </Step>
      {searchOn ? (
        <Step state={stage === "searching" ? "now" : stage === "thinking" ? "later" : "done"} title={t("progress.search")}>
          {searches.length > 0 ? (
            <ul className="grid gap-0.5 text-xs text-muted-foreground">
              {searches.map((query, index) => (
                <li key={index} className="truncate">
                  <bdi>{query}</bdi>
                </li>
              ))}
            </ul>
          ) : null}
        </Step>
      ) : null}
      {plans.map((plan, index) => (
        <Step
          key={index}
          state="done"
          title={
            <>
              {t("progress.ready", { tier: t.dynamic(`plan.tiers.${plan.tier}`, undefined, t("plan.tiers.custom")) })}
              <span className="text-muted-foreground">
                {" · "}
                <bdi>{plan.title}</bdi>
              </span>
            </>
          }
        >
          <span className="flex flex-wrap gap-1">
            {[...new Set(plan.parts.map((part) => partKey(part, brief.purpose)))].map((key) => (
              <span key={key} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                {t.dynamic(key)}
              </span>
            ))}
          </span>
        </Step>
      ))}
      {plans.length < expected ? (
        <Step
          state={stage === "writing" || stage === "fixing" ? "now" : "later"}
          title={
            stage === "fixing"
              ? t("progress.fixing", { n: String(next) })
              : plans.length === 0 && stage === "thinking"
                ? t("progress.plans")
                : t("progress.nextOf", { n: String(next), total: String(expected) })
          }
        />
      ) : null}
    </ol>
  );
}
