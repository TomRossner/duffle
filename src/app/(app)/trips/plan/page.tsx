import { Info, Sparkles } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/page-header";
import { PlanBriefFields } from "@/components/plan-brief-fields";
import { getT } from "@/i18n/server";
import { startPlan } from "@/lib/actions/planner";
import { plannerConfigured, webSearchConfigured } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";

export default async function PlanTripPage() {
  const t = await getT("planner");
  const user = await requireUser();
  // Start in the currency of the traveler's latest trip.
  const latest = await prisma.trip.findFirst({
    where: { members: { some: { userId: user.id, status: "ACCEPTED" } } },
    orderBy: { createdAt: "desc" },
    select: { baseCurrency: true },
  });
  const notice = !plannerConfigured() ? t("form.aiOff") : !webSearchConfigured() ? t("form.searchOff") : null;
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <PageHeader title={t("form.title")} description={t("form.intro")} />
      {notice ? (
        <p className="flex items-start gap-2 rounded-2xl bg-secondary/60 p-3 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" />
          {notice}
        </p>
      ) : null}
      <ActionForm action={startPlan} submitLabel={t("form.submit")} submitIcon={<Sparkles />} submitVariant="cta" className="grid gap-4">
        <PlanBriefFields defaultCurrency={latest?.baseCurrency ?? "USD"} />
      </ActionForm>
    </div>
  );
}
