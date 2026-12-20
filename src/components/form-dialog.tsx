"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { createContext, useCallback, useContext, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const CloseFormDialog = createContext<(() => void) | null>(null);

/** Closes the surrounding FormDialog, if there is one. Forms call it after a successful save. */
export function useCloseFormDialog() {
  return useContext(CloseFormDialog);
}

/**
 * Lets forms inside a hand-built dialog close it after saving, the way they close a FormDialog.
 * Works for any children, including editors rendered on the server and passed in.
 */
export function CloseFormDialogProvider({ close, children }: { close: () => void; children: React.ReactNode }) {
  return <CloseFormDialog.Provider value={close}>{children}</CloseFormDialog.Provider>;
}

type TriggerProps = {
  /** Text on the button that opens the dialog. Defaults to the title. */
  triggerLabel?: React.ReactNode;
  triggerIcon?: React.ReactNode;
  triggerVariant?: "default" | "cta" | "outline" | "secondary" | "ghost";
  triggerSize?: "default" | "sm" | "lg";
  triggerClassName?: string;
};

/**
 * A form in a dialog. Without `open`, it renders its own trigger button;
 * with `open`/`onOpenChange`, the caller opens it (from a menu item, say).
 */
export function FormDialog({
  title,
  description,
  icon,
  children,
  open: controlledOpen,
  onOpenChange,
  wide = false,
  triggerLabel,
  triggerIcon,
  triggerVariant = "default",
  triggerSize = "default",
  triggerClassName,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  wide?: boolean;
} & TriggerProps) {
  const tCommon = useT("common");
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const controlled = controlledOpen !== undefined;
  const open = controlled ? controlledOpen : uncontrolledOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );
  const close = useCallback(() => setOpen(false), [setOpen]);

  return (
    <>
      {controlled ? null : (
        <Button
          type="button"
          variant={triggerVariant}
          size={triggerSize}
          className={triggerClassName}
          onClick={() => setOpen(true)}
        >
          {triggerIcon ?? icon}
          {triggerLabel ?? title}
        </Button>
      )}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup
              className={cn(
                "dialog-popup",
                wide ? "max-w-2xl" : "max-w-lg",
              )}
            >
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {icon ? (
                    <span className="hidden size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary sm:grid [&_svg]:size-5">
                      {icon}
                    </span>
                  ) : null}
                  <div className="grid min-w-0 gap-0.5">
                  <Dialog.Title className="font-heading text-xl font-semibold tracking-tight text-pretty">
                    {title}
                  </Dialog.Title>
                  {description ? (
                    <Dialog.Description className="text-sm text-muted-foreground">{description}</Dialog.Description>
                  ) : null}
                  </div>
                </div>
                <Dialog.Close className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "-me-2 -mt-1 shrink-0 rounded-full")} aria-label={tCommon("close")}>
                  <X />
                </Dialog.Close>
              </div>
              <CloseFormDialog.Provider value={close}>{children}</CloseFormDialog.Provider>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
