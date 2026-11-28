"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Pencil, X } from "lucide-react";
import { useState } from "react";
import { AccountDetailsFields } from "@/components/account-details-fields";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/fields";
import { ProfilePhotoField } from "@/components/profile-photo-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { updateProfile } from "@/lib/actions/profile";

export function ProfileEditor({
  defaults,
}: {
  defaults: {
    name: string;
    gender: string | null;
    birthDate: string;
    phone: string | null;
    country: string | null;
    address: string | null;
    city: string | null;
    postalCode: string | null;
  };
}) {
  const t = useT("profile");
  const tc = useT("common");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={() => setOpen(true)}>
        <Pencil />
        {t("editProfile")}
      </Button>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup className="dialog-popup max-w-2xl">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <Dialog.Title className="text-lg font-medium">{t("editProfile")}</Dialog.Title>
                  <Dialog.Description className="text-sm text-muted-foreground">
                    {t("editHint")}
                  </Dialog.Description>
                </div>
                <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tc("close")}>
                  <X />
                </Dialog.Close>
              </div>
              <ActionForm action={updateProfile} submitLabel={t("saveProfile")} onSaved={() => setOpen(false)}>
                <Field label={t("name")}>
                  <Input name="name" defaultValue={defaults.name} autoComplete="name" required />
                </Field>
                <ProfilePhotoField />
                <AccountDetailsFields defaults={defaults} />
              </ActionForm>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
