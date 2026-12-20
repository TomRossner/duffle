import { Globe2, NotebookPen, PlaneTakeoff, Sparkles, WandSparkles, Wallet } from "lucide-react";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { CountriesPicker } from "@/components/countries-picker";
import { CurrencySelect, Field } from "@/components/fields";
import { PageHeader } from "@/components/page-header";
import { SeasonPreview } from "@/components/season-preview";
import { TripDatesFields } from "@/components/trip-dates-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getT } from "@/i18n/server";
import { createTrip } from "@/lib/actions/trips";
import { CopyTripDialog } from "@/components/copy-trip-dialog";
import { FocusOnWideScreens } from "@/components/focus-on-wide-screens";
import { formatDateRange } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";

function FormSection({
  id,
  step,
  icon: Icon,
  title,
  hint,
  children,
}: {
  id: string;
  step?: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={id} className="grid gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="relative grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
          <Icon className="size-5" />
          {step ? (
            <span className="absolute -top-1.5 -end-1.5 grid size-5 place-items-center rounded-full bg-primary text-[0.6875rem] font-semibold text-primary-foreground">
              {step}
            </span>
          ) : null}
        </span>
        <div className="grid gap-0.5">
          <h2 id={id} className="font-heading text-base font-semibold">
            {title}
          </h2>
          {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
        </div>
      </div>
      {children}
    </div>
  );
}

export default async function NewTripPage() {
  const t = await getT("trips");
  const tCopy = await getT("copy");
  const tPlanner = await getT("planner");
  const user = await requireUser();
  // Any trip can be the starting point for a new one: its places, plans, to-dos and lists at new dates.
  const earlier = await prisma.trip.findMany({
    where: { members: { some: { userId: user.id, status: "ACCEPTED" } } },
    orderBy: { startDate: "desc" },
    take: 6,
    select: { id: true, name: true, startDate: true, endDate: true },
  });
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <PageHeader title={t("newTrip.title")} description={t("newTrip.intro")} />

      <section className="flex flex-wrap items-center gap-4 rounded-3xl bg-secondary/60 p-5 ring-1 ring-primary/15">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-card text-primary">
          <WandSparkles className="size-5" />
        </span>
        <div className="grid min-w-0 flex-1 basis-64 gap-0.5">
          <h2 className="font-heading text-base font-semibold">{tPlanner("entry.title")}</h2>
          <p className="text-sm text-muted-foreground">{tPlanner("entry.body")}</p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link href="/trips/plan" />}>
          {tPlanner("entry.cta")}
        </Button>
      </section>

      <ActionForm
        action={createTrip}
        submitLabel={t("newTrip.create")}
        submitIcon={<PlaneTakeoff />}
        submitVariant="cta"
        className="grid gap-4"
      >
        <SeasonPreview />
        <FormSection id="trip-basics" step={1} icon={Sparkles} title={t("newTrip.basics")} hint={t("newTrip.basicsHint")}>
          <Field label={t("newTrip.tripName")}>
            <Input id="trip-name" name="name" placeholder={t("newTrip.namePlaceholder")} minLength={2} autoComplete="off" required />
            <FocusOnWideScreens id="trip-name" />
          </Field>
          <TripDatesFields />
        </FormSection>

        <FormSection id="trip-countries" step={2} icon={Globe2} title={t("newTrip.where")} hint={t("newTrip.whereHint")}>
          <CountriesPicker />
        </FormSection>

        <FormSection id="trip-money" step={3} icon={Wallet} title={t("newTrip.money")} hint={t("newTrip.moneyHint")}>
          <Field label={t("newTrip.baseCurrency")}>
            <CurrencySelect name="baseCurrency" withSymbols />
          </Field>
        </FormSection>

        <details className="group rounded-3xl bg-card/70 ring-1 ring-foreground/[0.05] open:bg-card open:shadow-soft">
          <summary className="flex cursor-pointer list-none items-center gap-3 p-5 [&::-webkit-details-marker]:hidden">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
              <NotebookPen className="size-5" />
            </span>
            <span className="grid gap-0.5">
              <span id="trip-note" className="font-heading font-semibold">
                {t("newTrip.note")}
              </span>
              <span className="text-sm text-muted-foreground">{t("newTrip.noteHint")}</span>
            </span>
            <span className="ms-auto text-xl leading-none text-muted-foreground transition-transform duration-300 group-open:rotate-45" aria-hidden>
              +
            </span>
          </summary>
          <div className="px-5 pb-5">
            <Textarea name="coverNote" rows={3} aria-labelledby="trip-note" placeholder={t("newTrip.notePlaceholder")} />
          </div>
        </details>
      </ActionForm>

      {earlier.length > 0 ? (
        <section className="grid gap-3 rounded-3xl bg-card/70 p-5 ring-1 ring-foreground/[0.05]">
          <div className="grid gap-0.5">
            <h2 className="font-heading text-base font-semibold">{tCopy("template.title")}</h2>
            <p className="text-sm text-muted-foreground">{tCopy("template.hint")}</p>
          </div>
          <ul className="grid gap-2">
            {earlier.map((trip) => (
              <li key={trip.id} className="flex items-center gap-3 rounded-2xl bg-surface p-3">
                <span className="grid min-w-0 flex-1">
                  <span className="truncate font-medium">
                    <bdi>{trip.name}</bdi>
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDateRange(trip.startDate, trip.endDate, t.locale)}</span>
                </span>
                <CopyTripDialog trip={trip} compact />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
