import { Globe2, NotebookPen, PlaneTakeoff, Sparkles, Wallet } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { CountriesPicker } from "@/components/countries-picker";
import { CurrencySelect, Field } from "@/components/fields";
import { PageHeader } from "@/components/page-header";
import { SeasonPreview } from "@/components/season-preview";
import { TripDatesFields } from "@/components/trip-dates-fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getT } from "@/i18n/server";
import { createTrip } from "@/lib/actions/trips";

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
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <PageHeader title={t("newTrip.title")} description={t("newTrip.intro")} />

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
            <Input name="name" placeholder={t("newTrip.namePlaceholder")} minLength={2} autoComplete="off" autoFocus required />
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
    </div>
  );
}
