"use client";

import { CalendarRange, Compass, SlidersHorizontal, Users, Wallet } from "lucide-react";
import { useState } from "react";
import { CurrencySelect, Field, Select } from "@/components/fields";
import { AirportInput } from "@/components/flight-autocomplete";
import { TripDatesFields } from "@/components/trip-dates-fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { PURPOSES } from "@/lib/planner";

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

/** The trip planner's brief: who, when, where and why, budget and a few preferences. Submits to startPlan. */
export function PlanBriefFields({ defaultCurrency }: { defaultCurrency: string }) {
  const t = useT("planner");
  const [dateMode, setDateMode] = useState<"exact" | "flexible">("exact");
  const [purpose, setPurpose] = useState<string>("ski");
  const [budgetMode, setBudgetMode] = useState<"perPerson" | "total" | "tiers">("perPerson");
  const [children, setChildren] = useState(0);

  return (
    <>
      <Section id="plan-who" icon={Users} title={t("form.who")} hint={t("form.whoHint")}>
        <Field label={t("form.from")}>
          <AirportInput name="origin" placeholder={t("form.fromPlaceholder")} required />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("form.adults")}>
            <Input name="adults" type="number" inputMode="numeric" min={1} max={20} defaultValue={2} required />
          </Field>
          <Field label={t("form.children")}>
            <Input
              name="children"
              type="number"
              inputMode="numeric"
              min={0}
              max={10}
              value={children}
              onChange={(event) => setChildren(Math.max(0, Math.min(10, Math.trunc(Number(event.target.value) || 0))))}
            />
          </Field>
          {/* Off while there are no children: a disabled field isn't sent with the form. */}
          <Field label={t("form.childAges")} className={children === 0 ? "opacity-60" : undefined}>
            <Input
              name="childAges"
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
        <TripDatesFields />
        {dateMode === "flexible" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("form.minNights")}>
              <Input name="minNights" type="number" inputMode="numeric" min={1} max={60} defaultValue={5} required />
            </Field>
            <Field label={t("form.maxNights")}>
              <Input name="maxNights" type="number" inputMode="numeric" min={1} max={60} defaultValue={7} required />
            </Field>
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
              <Input name="eventName" placeholder={t("form.eventNamePlaceholder")} required maxLength={120} />
            </Field>
            <Field label={t("form.eventDate")}>
              <Input name="eventDate" type="date" required />
            </Field>
          </div>
        ) : null}
        <Field label={t("form.places")}>
          <Input name="places" placeholder={t("form.placesPlaceholder")} autoComplete="off" />
        </Field>
        <Field label={t("form.placeHints")}>
          <Input name="placeHints" placeholder={t("form.placeHintsPlaceholder")} maxLength={300} autoComplete="off" />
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
            <Field label={t("form.amount")}>
              <Input name="budgetAmount" type="number" inputMode="decimal" min={1} step="any" required />
            </Field>
          ) : null}
          <Field label={t("form.currency")}>
            <CurrencySelect name="currency" defaultValue={defaultCurrency} />
          </Field>
        </div>
      </Section>

      <Section id="plan-prefs" icon={SlidersHorizontal} title={t("form.preferences")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("form.stay")}>
            <Select name="stay" defaultValue="any">
              {(["any", "hotel", "apartment", "hostel", "chalet"] as const).map((value) => (
                <option key={value} value={value}>
                  {t(`form.stays.${value}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("form.car")}>
            <Select name="car" defaultValue="maybe">
              {(["maybe", "yes", "no"] as const).map((value) => (
                <option key={value} value={value}>
                  {t(`form.cars.${value}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("form.maxStops")}>
            <Select name="maxStops" defaultValue="">
              <option value="">{t("form.stops.any")}</option>
              <option value="0">{t("form.stops.direct")}</option>
              <option value="1">{t("form.stops.one")}</option>
            </Select>
          </Field>
        </div>
        <Field label={t("form.note")}>
          <Textarea name="note" rows={2} maxLength={500} placeholder={t("form.notePlaceholder")} />
        </Field>
      </Section>
    </>
  );
}
