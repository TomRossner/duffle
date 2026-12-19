"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { updatePaymentLinks } from "@/lib/actions/profile";
import type { PaymentHandles, PaymentOption } from "@/lib/payment-links";
import { cn } from "@/lib/utils";

/** The profile's form for how others can pay this traveler back. */
export function PaymentLinksForm({ defaults }: { defaults: PaymentHandles }) {
  const t = useT("payments");
  // Kept in state so a rejected handle doesn't clear the others when React resets the form.
  const [values, setValues] = useState({
    paypalMe: defaults.paypalMe ?? "",
    revolutTag: defaults.revolutTag ?? "",
    bit: defaults.bit ?? "",
  });
  const bind = (name: keyof typeof values) => ({
    name,
    value: values[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setValues((current) => ({ ...current, [name]: event.target.value })),
  });
  return (
    <ActionForm action={updatePaymentLinks} submitLabel={t("form.save")}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("form.paypal")}>
          <Input {...bind("paypalMe")} dir="ltr" placeholder="paypal.me/name" autoComplete="off" />
          <span className="text-xs text-muted-foreground">{t("form.paypalHint")}</span>
        </Field>
        <Field label={t("form.revolut")}>
          <Input {...bind("revolutTag")} dir="ltr" placeholder="@tag" autoComplete="off" />
          <span className="text-xs text-muted-foreground">{t("form.revolutHint")}</span>
        </Field>
        <Field label={t("form.bit")}>
          <Input {...bind("bit")} dir="ltr" placeholder="05X-XXXXXXX" autoComplete="off" />
          <span className="text-xs text-muted-foreground">{t("form.bitHint")}</span>
        </Field>
      </div>
    </ActionForm>
  );
}

/** Pay buttons on a Settle up row the viewer owes: straight to the other traveler's PayPal, Revolut or Bit. */
export function PayButtons({
  options,
  amountText,
  className,
}: {
  options: PaymentOption[];
  amountText: string;
  className?: string;
}) {
  const t = useT("payments");
  const [copied, setCopied] = useState(false);
  if (options.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {options.map((option) =>
        option.kind === "bitPhone" ? (
          <Button
            key={option.kind}
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full bg-card"
            title={t("pay.bitPhoneHint", { amount: amountText })}
            onClick={() => {
              void navigator.clipboard.writeText(option.phone).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2500);
              });
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? t("pay.bitCopied") : t("pay.bitPhone", { phone: option.phone })}
          </Button>
        ) : (
          <Button
            key={option.kind}
            nativeButton={false}
            variant="outline"
            size="sm"
            className="rounded-full bg-card"
            render={<a href={option.url} target="_blank" rel="noopener noreferrer" />}
          >
            <ExternalLink />
            {t(`pay.${option.kind}`)}
          </Button>
        ),
      )}
    </div>
  );
}
