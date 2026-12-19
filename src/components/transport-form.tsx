"use client";

import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import { CheckList, CostFields, Field, FieldGroup } from "@/components/fields";
import { EMPTY_PLACE, PlaceField, type PlaceValue } from "@/components/place-field";
import { KindTags, StayDatesFields, type PersonOption } from "@/components/plan-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { updateTransport } from "@/lib/actions/schedule";
import { TRANSPORT_MODES, type TransportMode } from "@/lib/constants";

export type TransportDraft = {
  id: string;
  mode: TransportMode;
  operator: string;
  number: string;
  from: PlaceValue;
  to: PlaceValue;
  departAt: string;
  arriveAt: string;
  confirmation: string;
  seats: string;
  notes: string;
  travelerIds: string[];
};

/**
 * A train, bus, ferry or rental car. A car is picked up at one place and dropped off at another, so the
 * labels change with the mode; the fields don't.
 */
export function TransportFields({
  people,
  currency,
  draft,
  departAt = "",
  arriveAt = "",
  showCost = false,
}: {
  people: PersonOption[];
  currency?: string;
  draft?: TransportDraft;
  departAt?: string;
  arriveAt?: string;
  showCost?: boolean;
}) {
  const t = useT("transport");
  const [mode, setMode] = useState<TransportMode>(draft?.mode ?? "TRAIN");
  const car = mode === "CAR";
  const modes = TRANSPORT_MODES.map((id) => ({ id: `TRANSPORT_${id}`, label: t(`modes.${id}`) }));

  return (
    <>
      <FieldGroup label={t("form.mode")}>
        <KindTags
          name="modeChoice"
          value={`TRANSPORT_${mode}`}
          onValueChange={(next) => setMode(next.replace("TRANSPORT_", "") as TransportMode)}
          kinds={modes}
        />
        <input type="hidden" name="mode" value={mode} />
      </FieldGroup>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={car ? t("form.company") : t("form.operator")}>
          <Input name="operator" defaultValue={draft?.operator} placeholder={t(`placeholders.operator.${mode}`)} maxLength={80} />
        </Field>
        <Field label={car ? t("form.carClass") : t("form.number")}>
          <Input name="number" defaultValue={draft?.number} placeholder={t(`placeholders.number.${mode}`)} maxLength={40} />
        </Field>
      </div>
      <div className="grid gap-3">
        <PlaceField
          label={car ? t("form.pickUp") : t("form.from")}
          prefix="place"
          defaultValue={draft?.from ?? EMPTY_PLACE}
          placeholder={t(`placeholders.from.${mode}`)}
        />
        <PlaceField
          label={car ? t("form.dropOff") : t("form.to")}
          prefix="to"
          defaultValue={draft?.to ?? EMPTY_PLACE}
          placeholder={t(`placeholders.to.${mode}`)}
        />
      </div>
      <StayDatesFields
        checkInLabel={car ? t("form.pickUpTime") : t("form.departs")}
        checkOutLabel={car ? t("form.dropOffTime") : t("form.arrives")}
        defaultCheckIn={draft?.departAt ?? departAt}
        defaultCheckOut={draft?.arriveAt ?? arriveAt}
        startName="departAt"
        endName="arriveAt"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("form.confirmation")}>
          <Input name="confirmation" defaultValue={draft?.confirmation} maxLength={80} />
        </Field>
        {car ? null : (
          <Field label={t("form.seats")}>
            <Input
              name="seats"
              defaultValue={draft?.seats}
              placeholder={t("placeholders.seats")}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
          </Field>
        )}
      </div>
      <FieldGroup label={car ? t("form.drivers") : t("form.travelers")}>
        <CheckList
          name="traveler"
          options={people}
          checkedIds={draft?.travelerIds}
          defaultChecked={draft == null}
        />
      </FieldGroup>
      <Field label={t("form.notes")}>
        <Textarea name="notes" rows={2} defaultValue={draft?.notes} />
      </Field>
      {showCost && currency ? <CostFields currency={currency} /> : null}
    </>
  );
}

export function TransportEditor({
  tripId,
  transport,
  people,
  onSaved,
}: {
  tripId: string;
  transport: TransportDraft;
  people: PersonOption[];
  onSaved?: () => void;
}) {
  const t = useT("transport");
  return (
    <ActionForm
      action={updateTransport.bind(null, tripId, transport.id)}
      submitLabel={t("form.save")}
      className="grid gap-3"
      onSaved={onSaved}
    >
      <TransportFields people={people} draft={transport} />
    </ActionForm>
  );
}
