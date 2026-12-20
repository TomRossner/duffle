"use client";

import { Fragment, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { CheckBox } from "@/components/checkbox";
import { Field } from "@/components/fields";
import { BRAND, PaymentLogo, PaymentMark } from "@/components/payment-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { updatePaymentLinks } from "@/lib/actions/profile";
import type {
  PaymentHandles,
  PaymentOption,
  PaymentService,
} from "@/lib/payment-links";
import { cn } from "@/lib/utils";

const NAMES: Record<PaymentService, string> = {
  paypal: "PayPal",
  bit: "Bit",
  paybox: "PayBox",
};

/** The profile's form for how others can pay this traveler back, and whether Settle up offers it. */
export function PaymentLinksForm({
  defaults,
  hidden,
  profilePhone,
}: {
  defaults: PaymentHandles;
  hidden: string[];
  /** The profile's phone as an Israeli mobile (05XXXXXXXX), offered for Bit and PayBox while they are empty. */
  profilePhone?: string | null;
}) {
  const t = useT("payments");
  // Kept in state so a rejected value doesn't clear the others when the form resets.
  const [values, setValues] = useState({
    paypalMe: defaults.paypalMe ?? "",
    bit: defaults.bit ?? "",
    paybox: defaults.paybox ?? "",
  });
  const field = (
    name: keyof typeof values,
    service: PaymentService,
    placeholder: string,
  ) => (
    <Field
      label={
        <span className="inline-flex items-center gap-2">
          <PaymentLogo service={service} className="size-7 rounded-lg" />
          {t(`form.${service}`)}
        </span>
      }
    >
      <Input
        name={name}
        value={values[name]}
        onChange={(event) =>
          setValues((current) => ({ ...current, [name]: event.target.value }))
        }
        dir="ltr"
        placeholder={placeholder}
        autoComplete="off"
      />
      <span className="text-xs text-muted-foreground">
        {t(`form.${service}Hint`)}
      </span>
      {profilePhone && service !== "paypal" && !values[name].trim() ? (
        <button
          type="button"
          className="w-fit text-start text-xs font-medium text-primary underline-offset-2 hover:underline"
          onClick={() => setValues((current) => ({ ...current, [name]: profilePhone }))}
        >
          {t("form.usePhone", { phone: `${profilePhone.slice(0, 3)}-${profilePhone.slice(3)}` })}
        </button>
      ) : null}
      {/* Uncontrolled: after a save the page sends the stored choice back as its default, and the form resets to it. */}
      <span className="mt-1 flex items-center gap-2 text-sm">
        <CheckBox
          name={`show-${service}`}
          defaultChecked={!hidden.includes(service)}
        />
        {t("form.show")}
      </span>
    </Field>
  );
  return (
    <ActionForm action={updatePaymentLinks} submitLabel={t("form.save")}>
      <div className="grid divide-y divide-border sm:grid-cols-3 sm:gap-4 sm:divide-y-0 [&>*]:py-4 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0 sm:[&>*]:py-0">
        {field("paypalMe", "paypal", "paypal.me/name")}
        {field("bit", "bit", "05X-XXXXXXX")}
        {field("paybox", "paybox", "05X-XXXXXXX")}
      </div>
    </ActionForm>
  );
}

/**
 * Where a Bit or PayBox button goes when the traveler saved a phone number. Neither app takes a recipient or an
 * amount in a link, so these only open the app (or its store page when it isn't installed), and the button also
 * copies the number to paste in.
 */
const BIT_ANDROID_PACKAGE = "com.bnhp.payments.paymentsapp";
const APP_LINKS: Record<"bit" | "paybox", { href: string; android?: string }> =
  {
    // No documented link opens Bit on an iPhone, so the App Store page, where Open launches it.
    bit: {
      href: "https://apps.apple.com/app/id1182007739",
      android: `intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${BIT_ANDROID_PACKAGE};S.browser_fallback_url=${encodeURIComponent(`https://play.google.com/store/apps/details?id=${BIT_ANDROID_PACKAGE}`)};end`,
    },
    // PayBox's own app link, from payboxapp.com: opens the app, or the store when it isn't installed.
    paybox: { href: "https://payboxgen.onelink.me/oUSr/payboxwebsitedw" },
  };

/** Pay buttons on a Settle up row the viewer owes: straight to the other traveler's PayPal, Bit or PayBox. */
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
  const [copied, setCopied] = useState<PaymentService | null>(null);
  if (options.length === 0) return null;
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">{t("pay.with")}</span>
        {options.map((option, index) => {
          const phone = "phone" in option ? option.phone : null;
          const app =
            phone && option.service !== "paypal"
              ? APP_LINKS[option.service]
              : null;
          const href = "url" in option ? option.url : (app?.href ?? "#");
          return (
            <Fragment key={option.service}>
              {index > 0 ? (
                <span
                  aria-hidden
                  className="select-none text-muted-foreground/50"
                >
                  |
                </span>
              ) : null}
              <Button
                nativeButton={false}
                variant="outline"
                size="sm"
                className="h-8 min-w-16 justify-center rounded-full border-0 px-4 hover:opacity-90"
                style={{ backgroundColor: BRAND[option.service] }}
                aria-label={NAMES[option.service]}
                title={
                  phone
                    ? t("pay.phoneHint", {
                        service: NAMES[option.service],
                        amount: amountText,
                      })
                    : NAMES[option.service]
                }
                render={
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => {
                      if (!phone) return;
                      // The app can't be told who to pay, so the number goes on the clipboard on the way.
                      void navigator.clipboard?.writeText(phone).then(() => {
                        setCopied(option.service);
                        window.setTimeout(
                          () =>
                            setCopied((current) =>
                              current === option.service ? null : current,
                            ),
                          6000,
                        );
                      });
                      if (
                        app?.android &&
                        /Android/i.test(navigator.userAgent)
                      ) {
                        event.preventDefault();
                        window.location.href = app.android;
                      }
                    }}
                  />
                }
              >
                <PaymentMark service={option.service} />
              </Button>
            </Fragment>
          );
        })}
      </div>
      {copied ? (
        <p role="status" className="text-xs text-muted-foreground">
          {t("pay.copied", { service: NAMES[copied], amount: amountText })}
        </p>
      ) : null}
    </div>
  );
}
