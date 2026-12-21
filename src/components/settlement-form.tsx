"use client";

import { SavedLabel, useSavedFlash } from "@/components/action-form";
import { useActionState, useEffect } from "react";
import { CurrencyRateFields } from "@/components/currency-rate-fields";
import { DateRangePicker } from "@/components/date-range-picker";
import { Field, Select } from "@/components/fields";
import { useCloseFormDialog } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { createSettlement } from "@/lib/actions/expenses";
import { isolateName } from "@/lib/bidi";
import { useKeptForm } from "@/lib/use-kept-form";

export function SettlementForm({
  tripId,
  members,
  currency,
  defaults,
  onSaved,
}: {
  tripId: string;
  members: { id: string; name: string }[];
  currency: string;
  /** Filled in from a suggested payment in Settle up. */
  defaults?: { fromUserId: string; toUserId: string; amount: number; date: string };
  onSaved?: () => void;
}) {
  const t = useT("money");
  const tCommon = useT("common");
  const [state, formAction, pending] = useActionState(createSettlement.bind(null, tripId), null);
  const [keptRef, keptSubmit] = useKeptForm(formAction, state);
  const savedText = useSavedFlash(state, tCommon("saved"));

  const closeDialog = useCloseFormDialog();
  useEffect(() => {
    if (!(state && "ok" in state && state.ok)) return;
    onSaved?.();
    closeDialog?.();
  }, [state, onSaved, closeDialog]);

  return (
    <form ref={keptRef} action={formAction} onSubmit={keptSubmit} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("form.from")}>
          <Select name="fromUserId" defaultValue={defaults?.fromUserId ?? members[0]?.id}>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {isolateName(member.name)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("form.to")}>
          <Select name="toUserId" defaultValue={defaults?.toUserId ?? members[1]?.id ?? members[0]?.id}>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {isolateName(member.name)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("form.amount")}>
          <Input name="amount" type="number" min="0.01" step="0.01" defaultValue={defaults?.amount.toFixed(2)} required />
        </Field>
        <CurrencyRateFields defaultValue={currency} baseCurrency={currency} withSymbols />
        <DateRangePicker single label={t("form.date")} startName="date" defaultStart={defaults?.date} required />
      </div>
      {state && "error" in state ? <p className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? tCommon("saving") : savedText ? <SavedLabel text={savedText} /> : t("form.recordPayment")}
      </Button>
    </form>
  );
}
