import { PageHeader } from "@/components/page-header";
import { PlanBrief } from "@/components/plan-brief";
import { getT } from "@/i18n/server";

/** The planner's form on its own. `?from=<plan id>` fills it with that plan's brief, to change it and plan again. */
export default async function PlanTripPage({ searchParams }: { searchParams: Promise<{ from?: string | string[] }> }) {
  const { from } = await searchParams;
  const t = await getT("planner");
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <PageHeader title={t("form.title")} description={t("form.intro")} />
      <PlanBrief fromPlanId={typeof from === "string" ? from : undefined} />
    </div>
  );
}
