"use client";

import { CalendarRange, Compass, SlidersHorizontal, Users, Wallet } from "lucide-react";
import { useState } from "react";
import { CurrencySelect, Field, Select } from "@/components/fields";
import { AirportInput } from "@/components/flight-autocomplete";
import { TripDatesFields } from "@/components/trip-dates-fields";
import { NumberStepper } from "@/components/number-stepper";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { PURPOSES, type TripBrief } from "@/lib/planner";

function Section({
  id,
  icon: Icon,
  title,
  hint,
  children,
}: {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={id} className="grid gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
          <Icon className="size-5" />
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

/** The trip planner's brief: who, when, where and why, budget and a few preferences. Submits to startPlan. Starts from `brief` when changing one. */
export function PlanBriefFields({ defaultCurrency, brief }: { defaultCurrency: string; brief?: TripBrief }) {
  const t = useT("planner");
  const dates = brief?.dates;
  const flexible = dates?.kind === "flexible" ? dates : null;
  const [dateMode, setDateMode] = useState<"exact" | "flexible">(dates?.kind ?? "exact");
  const [purpose, setPurpose] = useState<string>(brief?.purpose ?? "ski");
  const [budgetMode, setBudgetMode] = useState<"perPerson" | "total" | "tiers">(brief?.budget.kind ?? "perPerson");
  const [children, setChildren] = useState(brief?.childAges.length ?? 0);

  return (
    <>
      <Section id="plan-who" icon={Users} title={t("form.who")} hint={t("form.whoHint")}>
        <Field label={t("form.from")}>
          <AirportInput name="origin" defaultValue={brief?.origin} placeholder={t("form.fromPlaceholder")} required />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberStepper label={t("form.adults")} name="adults" min={1} max={20} defaultValue={brief?.adults ?? 2} required />
          <NumberStepper
            label={t("form.children")}
            name="children"
            min={0}
            max={10}
            value={children}
            onValueChange={(value) => setChildren(Math.max(0, Math.min(10, Math.trunc(value ?? 0))))}
          />
          {/* Off while there are no children: a disabled field isn't sent with the form. */}
          <Field label={t("form.childAges")} className={children === 0 ? "opacity-60" : undefined}>
            <Input
              name="childAges"
              defaultValue={brief?.childAges.join(", ")}
              placeholder={children === 0 ? undefined : t("form.childAgesPlaceholder")}
              inputMode="numeric"
              autoComplete="off"
              disabled={children === 0}
              required={children > 0}
            />
          </Field>
        </div>
      </Section>

      <Section id="plan-when" icon={CalendarRange} title={t("form.when")} hint={t("form.whenHint")}>
        <div role="radiogroup" aria-label={t("form.dateMode")} className="flex flex-wrap gap-2">
          {(["exact", "flexible"] as const).map((mode) => (
            <label
              key={mode}
              className="flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-sm ring-1 ring-foreground/10 has-checked:bg-secondary has-checked:ring-primary/40"
            >
              <input type="radio" name="dateMode" value={mode} checked={dateMode === mode} onChange={() => setDateMode(mode)} className="accent-primary" />
              {t(`form.${mode}`)}
            </label>
          ))}
        </div>
        <TripDatesFields
          defaultStart={dates?.kind === "flexible" ? dates.earliest : dates?.start}
          defaultEnd={dates?.kind === "flexible" ? dates.latest : dates?.end}
        />
        {dateMode === "flexible" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberStepper label={t("form.minNights")} name="minNights" min={1} max={60} defaultValue={flexible?.minNights ?? 5} required />
            <NumberStepper label={t("form.maxNights")} name="maxNights" min={1} max={60} defaultValue={flexible?.maxNights ?? 7} required />
          </div>
        ) : null}
      </Section>

      <Section id="plan-where" icon={Compass} title={t("form.where")} hint={t("form.whereHint")}>
        <Field label={t("form.purpose")}>
          <Select name="purpose" value={purpose} onChange={(event) => setPurpose(event.target.value)}>
            {PURPOSES.map((value) => (
              <option key={value} value={value}>
                {t(`form.purposes.${value === "other" ? "somethingElse" : value}`)}
              </option>
            ))}
          </Select>
        </Field>
        {purpose === "event" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("form.eventName")}>
              <Input name="eventName" defaultValue={brief?.event?.name} placeholder={t("form.eventNamePlaceholder")} required maxLength={120} />
            </Field>
            <Field label={t("form.eventDate")}>
              <Input name="eventDate" type="date" defaultValue={brief?.event?.date} required />
            </Field>
          </div>
        ) : null}
        <Field label={t("form.places")}>
          <Input name="places" defaultValue={brief?.places.join(", ")} placeholder={t("form.placesPlaceholder")} autoComplete="off" />
        </Field>
        <Field label={t("form.placeHints")}>
          <Input name="placeHints" defaultValue={brief?.placeHints} placeholder={t("form.placeHintsPlaceholder")} maxLength={300} autoComplete="off" />
        </Field>
      </Section>

      <Section id="plan-budget" icon={Wallet} title={t("form.budget")} hint={t("form.budgetHint")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("form.budgetMode")}>
            <Select name="budgetMode" value={budgetMode} onChange={(event) => setBudgetMode(event.target.value as typeof budgetMode)}>
              <option value="perPerson">{t("form.perPerson")}</option>
              <option value="total">{t("form.total")}</option>
              <option value="tiers">{t("form.tiers")}</option>
            </Select>
          </Field>
          {budgetMode !== "tiers" ? (
            <NumberStepper
              label={t("form.amount")}
              name="budgetAmount"
              min={100}
              max={1_000_000}
              step={100}
              defaultValue={brief && brief.budget.kind !== "tiers" ? brief.budget.amount : undefined}
              required
            />
          ) : null}
          <Field label={t("form.currency")}>
            <CurrencySelect name="currency" defaultValue={brief?.budget.currency ?? defaultCurrency} />
          </Field>
        </div>
      </Section>

      <Section id="plan-prefs" icon={SlidersHorizontal} title={t("form.preferences")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("form.stay")}>
            <Select name="stay" defaultValue={brief?.stay ?? "any"}>
              {(["any", "hotel", "apartment", "hostel", "chalet"] as const).map((value) => (
                <option key={value} value={value}>
                  {t(`form.stays.${value}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("form.car")}>
            <Select name="car" defaultValue={brief?.car ?? "maybe"}>
              {(["maybe", "yes", "no"] as const).map((value) => (
                <option key={value} value={value}>
                  {t(`form.cars.${value}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("form.maxStops")}>
            <Select name="maxStops" defaultValue={brief?.maxStops?.toString() ?? ""}>
              <option value="">{t("form.stops.any")}</option>
              <option value="0">{t("form.stops.direct")}</option>
              <option value="1">{t("form.stops.one")}</option>
            </Select>
          </Field>
        </div>
        <Field label={t("form.note")}>
          <Textarea name="note" defaultValue={brief?.note} rows={2} maxLength={500} placeholder={t("form.notePlaceholder")} />
        </Field>
      </Section>
    </>
  );
}
