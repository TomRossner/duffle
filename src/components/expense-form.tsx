"use client";

import { SavedLabel, useSavedFlash } from "@/components/action-form";
import { FileText, Trash2 } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { DocumentFileField, type ScanResult } from "@/components/document-file-field";
import { CheckBox } from "@/components/checkbox";
import { DateRangePicker } from "@/components/date-range-picker";
import { ExpenseCategoryPicker } from "@/components/expense-category";
import { CurrencyRateFields } from "@/components/currency-rate-fields";
import { Field, FieldGroup, Select } from "@/components/fields";
import { useCloseFormDialog } from "@/components/form-dialog";
import { MemberTag } from "@/components/member-tag";
import { SplitTypePicker } from "@/components/split-type";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import { useKeptForm } from "@/lib/use-kept-form";

type Member = { id: string; name: string; imageKey?: string | null };

type FormState = { error?: string; ok?: boolean } | null | undefined;

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export type ExpenseFormDefaults = {
  title: string;
  amount: string;
  currency: string;
  manualRate: string;
  date: string;
  category: string;
  paidById: string;
  splitType: string;
  participantIds: string[];
  shareAmounts: Record<string, string>;
  sharePercents: Record<string, string>;
  notes: string;
  /** The receipt already kept with the expense. */
  receipt?: { key: string; type: string | null } | null;
};

/** Reads a receipt for the expense form; the trip is bound on the server. */
export type ReceiptScan = (body: FormData) => Promise<ScanResult>;

export function ExpenseForm({
  action,
  members,
  currency,
  submitLabel,
  includeCategory = true,
  defaultCategory = "OTHER",
  defaults,
  scanReceipt,
  onSaved,
}: {
  action: Action;
  members: Member[];
  currency: string;
  submitLabel: string;
  includeCategory?: boolean;
  defaultCategory?: string;
  defaults?: ExpenseFormDefaults;
  /** Offers a receipt upload that fills the form in; leave out for settlements. */
  scanReceipt?: ReceiptScan;
  onSaved?: () => void;
}) {
  const t = useT("money");
  const tReceipts = useT("receipts");
  // A reading replaces these defaults and remounts the fields that keep their own state.
  const [read, setRead] = useState<Partial<ExpenseFormDefaults>>({});
  const [readCount, setReadCount] = useState(0);
  const [removeReceipt, setRemoveReceipt] = useState(false);
  const shown = { ...defaults, ...read };
  const tCommon = useT("common");
  const [splitType, setSplitType] = useState(defaults?.splitType ?? "EQUAL");
  const [selected, setSelected] = useState<string[]>(defaults?.participantIds ?? members.map((member) => member.id));
  const [state, formAction, pending] = useActionState(action, null);
  const [keptRef, keptSubmit] = useKeptForm(formAction, state);
  const savedText = useSavedFlash(state, tCommon("saved"));

  const closeDialog = useCloseFormDialog();
  useEffect(() => {
    if (!state?.ok) return;
    onSaved?.();
    closeDialog?.();
  }, [state, onSaved, closeDialog]);

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <form ref={keptRef} action={formAction} onSubmit={keptSubmit} className="grid gap-3">
      {scanReceipt ? (
        <div className="grid gap-2">
          {defaults?.receipt && !removeReceipt ? (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/files/${defaults.receipt.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tone-sky inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium"
              >
                <FileText className="size-4 text-[var(--tone-icon)]" />
                {tReceipts("open")}
              </a>
              <Button type="button" variant="ghost" size="sm" onClick={() => setRemoveReceipt(true)}>
                <Trash2 />
                {tReceipts("remove")}
              </Button>
            </div>
          ) : null}
          {removeReceipt ? <input type="hidden" name="removeReceipt" value="1" /> : null}
          <DocumentFileField
            label={defaults?.receipt && !removeReceipt ? tReceipts("replace") : tReceipts("label")}
            reader={{
              read: scanReceipt,
              fields: [],
              hint: tReceipts("hint"),
              nothingFound: tReceipts("nothing"),
              apply: (facts) => {
                const keys: ("title" | "amount" | "currency" | "date" | "category")[] = ["title", "amount", "currency", "date"];
                if (includeCategory) keys.push("category");
                const next: Partial<ExpenseFormDefaults> = {};
                const filled: string[] = [];
                for (const key of keys) {
                  const value = facts[key];
                  if (!value) continue;
                  next[key] = value;
                  filled.push(tReceipts(`fields.${key}`));
                }
                if (filled.length > 0) {
                  setRead((current) => ({ ...current, ...next }));
                  setReadCount((count) => count + 1);
                }
                return filled;
              },
            }}
          />
        </div>
      ) : null}
      <div key={readCount} className="grid gap-3 sm:grid-cols-2">
        <Field label={t("form.title")}>
          <Input name="title" defaultValue={shown.title} required />
        </Field>
        <Field label={t("form.amount")}>
          <Input name="amount" type="number" min="0.01" step="0.01" defaultValue={shown.amount} required />
        </Field>
        <CurrencyRateFields
          defaultValue={shown.currency ?? currency}
          baseCurrency={currency}
          defaultRate={shown.manualRate}
          withSymbols
        />
        <DateRangePicker single label={t("form.date")} startName="date" defaultStart={shown.date} required />
        {includeCategory ? (
          <ExpenseCategoryPicker defaultValue={shown.category ?? defaultCategory} />
        ) : (
          <input type="hidden" name="category" value={defaultCategory} />
        )}
        <Field label={t("form.paidBy")}>
          <Select name="paidById" defaultValue={shown.paidById ?? members[0]?.id}>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {isolateName(member.name)}
              </option>
            ))}
          </Select>
        </Field>
        <FieldGroup label={t("form.split")}>
          <SplitTypePicker name="splitType" value={splitType} onValueChange={setSplitType} />
        </FieldGroup>
      </div>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">{t("form.travelers")}</legend>
        {members.map((member) => (
          <label key={member.id} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-muted py-1 pe-3 ps-1.5">
              <CheckBox
                name="participant"
                value={member.id}
                checked={selected.includes(member.id)}
                onChange={() => toggle(member.id)}
              />
              <MemberTag userId={member.id} name={member.name} imageKey={member.imageKey} />
            </span>
            {splitType === "EXACT" && selected.includes(member.id) ? (
              <Input
                name={`shareAmount:${member.id}`}
                type="number"
                min="0"
                step="0.01"
                placeholder={t("form.amount")}
                className="max-w-32"
                defaultValue={defaults?.shareAmounts[member.id]}
              />
            ) : null}
            {splitType === "PERCENT" && selected.includes(member.id) ? (
              <Input
                name={`sharePercent:${member.id}`}
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="%"
                className="max-w-24"
                defaultValue={defaults?.sharePercents[member.id]}
              />
            ) : null}
          </label>
        ))}
      </fieldset>
      <Field label={t("form.notes")}>
        <Textarea name="notes" rows={2} defaultValue={defaults?.notes} />
      </Field>
      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? tCommon("saving") : savedText ? <SavedLabel text={savedText} /> : submitLabel}
      </Button>
    </form>
  );
}
