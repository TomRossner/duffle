"use client";

import { HandCoins, Plus, ReceiptText } from "lucide-react";
import { ExpenseForm, type ReceiptScan } from "@/components/expense-form";
import { FormDialog } from "@/components/form-dialog";
import { SettlementForm } from "@/components/settlement-form";
import { useT } from "@/i18n/client";

type Member = { id: string; name: string; imageKey?: string | null };

type Action = (
  state: { error?: string; ok?: boolean } | null | undefined,
  formData: FormData,
) => Promise<{ error?: string; ok?: boolean } | null | undefined>;

export function ExpenseFormToggle({
  label,
  description,
  action,
  members,
  currency,
  submitLabel,
  scanReceipt,
}: {
  label: string;
  description: string;
  action: Action;
  members: Member[];
  currency: string;
  submitLabel: string;
  scanReceipt?: ReceiptScan;
}) {
  return (
    <FormDialog
      title={label}
      description={description}
      icon={<ReceiptText />}
      triggerIcon={<Plus />}
      triggerVariant="cta"
      triggerClassName="w-full sm:w-fit"
      wide
    >
      <ExpenseForm action={action} members={members} currency={currency} submitLabel={submitLabel} scanReceipt={scanReceipt} />
    </FormDialog>
  );
}

export function SettlementFormToggle({
  tripId,
  members,
  currency,
  defaults,
  triggerLabel,
}: {
  tripId: string;
  members: { id: string; name: string }[];
  currency: string;
  /** A suggested payment from Settle up: the form opens filled in, from a small button. */
  defaults?: { fromUserId: string; toUserId: string; amount: number; date: string };
  triggerLabel?: React.ReactNode;
}) {
  const t = useT("money");
  return (
    <FormDialog
      title={t("panel.recordTitle")}
      description={t("panel.recordDescription")}
      icon={<HandCoins />}
      triggerIcon={defaults ? <HandCoins /> : undefined}
      triggerLabel={triggerLabel}
      triggerVariant={defaults ? "outline" : "secondary"}
      triggerSize={defaults ? "sm" : "default"}
      triggerClassName={defaults ? "shrink-0 rounded-full bg-card" : "w-full sm:w-fit"}
    >
      <SettlementForm tripId={tripId} members={members} currency={currency} defaults={defaults} />
    </FormDialog>
  );
}
