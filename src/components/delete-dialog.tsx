"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

export function DeleteDialog({
  open,
  onOpenChange,
  message,
  confirmLabel,
  pending = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message: string;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
}) {
  const t = useT("ui");
  const tCommon = useT("common");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop z-[80]" />
        <Dialog.Viewport className="dialog-viewport z-[80]">
          <Dialog.Popup className="dialog-popup max-w-sm">
            <span className="mb-3 grid size-11 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              <Trash2 className="size-5" aria-hidden />
            </span>
            <Dialog.Title className="font-heading text-xl font-semibold">{t("confirmTitle")}</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-muted-foreground">{message}</Dialog.Description>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
                {tCommon("cancel")}
              </Button>
              <Button type="button" variant="danger" onClick={onConfirm} disabled={pending}>
                {pending ? tCommon("deleting") : (confirmLabel ?? tCommon("delete"))}
              </Button>
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
