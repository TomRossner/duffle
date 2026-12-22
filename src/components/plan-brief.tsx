import { Info, Sparkles } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { PlanBriefFields } from "@/components/plan-brief-fields";
import { getT } from "@/i18n/server";
import { startPlan } from "@/lib/actions/planner";
import { TripBrief } from "@/lib/planner";
import { plannerConfigured, webSearchConfigured } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";

/**
 * The trip planner's form, with a note when live search or the AI isn't set up. With `fromPlanId`, it starts
 * from the brief of that plan, if it is the traveler's own.
 */
export async function PlanBrief({ fromPlanId }: { fromPlanId?: string }) {
  const t = await getT("planner");
  const user = await requireUser();
  // Start in the currency of the traveler's latest trip.
  const latest = await prisma.trip.findFirst({
    where: { members: { some: { userId: user.id, status: "ACCEPTED" } } },
    orderBy: { createdAt: "desc" },
    select: { baseCurrency: true },
  });
  const from = fromPlanId
    ? await prisma.tripPlan.findFirst({ where: { id: fromPlanId, ownerId: user.id }, select: { brief: true } })
    : null;
  const brief = from ? TripBrief.safeParse(from.brief).data : undefined;
  const notice = !plannerConfigured() ? t("form.aiOff") : !webSearchConfigured() ? t("form.searchOff") : null;
  return (
    <div className="grid gap-4">
      {notice ? (
        <p className="flex items-start gap-2 rounded-2xl bg-secondary/60 p-3 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" />
          {notice}
        </p>
      ) : null}
      <ActionForm action={startPlan} submitLabel={t("form.submit")} submitIcon={<Sparkles />} submitVariant="cta" className="grid gap-4">
        <PlanBriefFields defaultCurrency={latest?.baseCurrency ?? "USD"} brief={brief} />
      </ActionForm>
    </div>
  );
}
