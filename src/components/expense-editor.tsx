"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { Check, EllipsisVertical, Pencil, Trash2, Undo2, X } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "@/components/delete-dialog";
import { ExpenseForm, type ExpenseFormDefaults, type ReceiptScan } from "@/components/expense-form";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/client";

type Member = { id: string; name: string; imageKey?: string | null };

type Action = (
  state: { error?: string; ok?: boolean } | null | undefined,
  formData: FormData,
) => Promise<{ error?: string; ok?: boolean } | null | undefined>;

type RunAction = () => Promise<{ error?: string } | void>;

const menuItemClass =
  "menu-item";

export function ExpenseRowMenu({
  title,
  action,
  members,
  currency,
  defaults,
  markPaid,
  remove,
  scanReceipt,
}: {
  title: string;
  action: Action;
  scanReceipt?: ReceiptScan;
  members: Member[];
  currency: string;
  defaults: ExpenseFormDefaults;
  markPaid?: { paid: boolean; action: RunAction };
  remove: RunAction;
}) {
  const t = useT("money");
  const tCommon = useT("common");
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const settlement = defaults.category === "SETTLEMENT";

  async function run(next: RunAction) {
    setError(null);
    const result = await next();
    if (result && "error" in result && result.error) setError(result.error);
  }

  return (
    <div className="flex flex-col items-end">
      <Menu.Root>
        <Menu.Trigger
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          aria-label={tCommon("actionsFor", { name: title })}
        >
          <EllipsisVertical />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
            <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
              <Menu.Item className={menuItemClass} onClick={() => setEditing(true)}>
                <Pencil className="size-3.5" />
                {tCommon("edit")}
              </Menu.Item>
              {markPaid ? (
                <Menu.Item className={menuItemClass} onClick={() => void run(markPaid.action)}>
                  {markPaid.paid ? <Undo2 className="size-3.5" /> : <Check className="size-3.5" />}
                  {markPaid.paid ? t("editor.markUnpaid") : t("editor.markPaid")}
                </Menu.Item>
              ) : null}
              <Menu.Item className={`${menuItemClass} text-destructive`} onClick={() => setConfirming(true)}>
                <Trash2 className="size-3.5" />
                {tCommon("delete")}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
      <Dialog.Root open={editing} onOpenChange={setEditing}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup className="dialog-popup max-w-2xl">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <Dialog.Title className="text-lg font-medium">{t("editor.editTitle")}</Dialog.Title>
                  <Dialog.Description className="text-sm text-muted-foreground">
                    {t("editor.editDescription")}
                  </Dialog.Description>
                </div>
                <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tCommon("close")}>
                  <X />
                </Dialog.Close>
              </div>
              <ExpenseForm
                action={action}
                members={members}
                currency={currency}
                submitLabel={tCommon("save")}
                includeCategory={!settlement}
                defaultCategory={defaults.category}
                defaults={defaults}
                scanReceipt={settlement ? undefined : scanReceipt}
                onSaved={() => setEditing(false)}
              />
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        message={t("editor.confirmDelete", { title })}
        onConfirm={() => {
          setConfirming(false);
          void run(remove);
        }}
      />
    </div>
  );
}
