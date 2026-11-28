"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysBetween(from: string, to: string) {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.round((end - start) / DAY_MS);
}

/**
 * The trip details form. When the start date moves and the trip has dated plans, it asks whether to
 * move the plans, activities and destinations by the same number of days before saving.
 */
export function TripDetailsForm({
  action,
  submitLabel,
  startDate,
  datedPlans,
  children,
}: {
  action: (state: never, formData: FormData) => Promise<{ error?: string; ok?: boolean } | undefined>;
  submitLabel: string;
  /** The saved start date, YYYY-MM-DD. */
  startDate: string;
  /** How many plans and activities have a date, so the question is only asked when something would move. */
  datedPlans: number;
  children: React.ReactNode;
}) {
  const t = useT("trips");
  const tCommon = useT("common");
  const formRef = useRef<HTMLFormElement | null>(null);
  const shiftRef = useRef<HTMLInputElement>(null);
  // Set while the dialog resubmits the form, so the second submit goes straight through.
  const answered = useRef(false);
  const [offset, setOffset] = useState(0);
  const [asking, setAsking] = useState(false);

  function submit(shift: boolean) {
    if (shiftRef.current) shiftRef.current.value = shift ? "1" : "";
    answered.current = true;
    setAsking(false);
    formRef.current?.requestSubmit();
  }

  const days = tCommon("days", { count: Math.abs(offset) });

  return (
    <>
      <ActionForm
        action={action}
        submitLabel={submitLabel}
        onSubmit={(event) => {
          formRef.current = event.currentTarget;
          if (answered.current) {
            answered.current = false;
            return;
          }
          if (shiftRef.current) shiftRef.current.value = "";
          const next = String(new FormData(event.currentTarget).get("startDate") ?? "");
          const moved = next ? daysBetween(startDate, next) : 0;
          if (moved === 0 || datedPlans === 0) return;
          event.preventDefault();
          setOffset(moved);
          setAsking(true);
        }}
      >
        {children}
        <input ref={shiftRef} type="hidden" name="shiftPlans" defaultValue="" />
      </ActionForm>
      <Dialog.Root open={asking} onOpenChange={setAsking}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop fixed inset-0 z-[80] bg-black/40" />
          <Dialog.Viewport className="fixed inset-0 z-[80] flex items-center justify-center p-4">
            <Dialog.Popup className="dialog-popup w-full max-w-sm rounded-xl bg-popover p-6 text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-none">
              <Dialog.Title className="text-lg font-medium">{t("overview.shiftTitle")}</Dialog.Title>
              <Dialog.Description className="mt-1 grid gap-2 text-sm text-muted-foreground">
                <span>{offset > 0 ? t("overview.shiftLater", { days }) : t("overview.shiftEarlier", { days })}</span>
                <span>{t("overview.shiftNote")}</span>
              </Dialog.Description>
              <div className="mt-5 grid gap-2 sm:flex sm:flex-row-reverse">
                <Button type="button" onClick={() => submit(true)}>
                  {t("overview.shiftMove", { days })}
                </Button>
                <Button type="button" variant="outline" onClick={() => submit(false)}>
                  {t("overview.shiftKeep")}
                </Button>
                <Button type="button" variant="ghost" className="sm:me-auto" onClick={() => setAsking(false)}>
                  {tCommon("cancel")}
                </Button>
              </div>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
