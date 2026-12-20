"use client";

import { useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, Eye, Link2, RefreshCw, Share2, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/client";

type Result = { error?: string; ok?: boolean };

/** The read-only link for family at home; only admins can turn it on, change it or turn it off. */
export type FamilyLink = {
  url: string | null;
  canManage: boolean;
  reset: () => Promise<Result>;
  turnOff: () => Promise<Result>;
};

export function ShareTrip({ tripId, name, url, family }: { tripId: string; name: string; url: string; family?: FamilyLink }) {
  const t = useT("trips");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname !== `/trips/${tripId}`) return null;

  return (
    <>
      <Button type="button" variant="outline" size="sm" className="glass shrink-0 border-transparent" onClick={() => setOpen(true)}>
        <Share2 />
        {t("header.share")}
      </Button>
      <ShareTripDialog open={open} onOpenChange={setOpen} name={name} url={url} family={family} />
    </>
  );
}

/** Opens the same dialog as the header's Share button, from anywhere on the page. */
export function ShareJoinLinkButton({ name, url, label }: { name: string; url: string; label: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        <Link2 />
        {label}
      </Button>
      <ShareTripDialog open={open} onOpenChange={setOpen} name={name} url={url} />
    </>
  );
}

function ShareTripDialog({
  open,
  onOpenChange,
  name,
  url,
  family,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  url: string;
  family?: FamilyLink;
}) {
  const t = useT("trips");
  const tCommon = useT("common");
  const [copied, setCopied] = useState(false);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(t("share.whatsappText", { name, url }))}`;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Viewport className="dialog-viewport">
          <Dialog.Popup className="dialog-popup max-w-lg">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-lg font-medium">{t("share.title")}</Dialog.Title>
                <Dialog.Description className="text-sm text-muted-foreground">
                  {t("share.description")}
                </Dialog.Description>
              </div>
              <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tCommon("close")}>
                <X />
              </Dialog.Close>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <div className="mx-auto rounded-xl bg-white p-3 sm:mx-0">
                <QRCodeSVG value={url} size={200} className="size-50 sm:size-37" />
              </div>
              <div className="grid w-full min-w-0 flex-1 basis-full gap-3 sm:basis-60">
                <input
                  readOnly
                  value={url}
                  dir="ltr"
                  className="h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2 text-sm"
                  onFocus={(event) => event.currentTarget.select()}
                />
                <div className="grid gap-2 sm:flex sm:flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      void navigator.clipboard.writeText(url).then(() => {
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 2000);
                      });
                    }}
                  >
                    {copied ? <Check /> : <Copy />}
                    {copied ? tCommon("copied") : t("share.copyLink")}
                  </Button>
                  <Button
                    nativeButton={false}
                    variant="outline"
                    render={<a href={whatsapp} target="_blank" rel="noreferrer" />}
                  >
                    <img src="/whatsapp.png" alt="" className="size-5 rounded-full" />
                    WhatsApp
                  </Button>
                </div>
              </div>
            </div>
            {family && (family.url || family.canManage) ? <FamilyLinkSection family={family} /> : null}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FamilyLinkSection({ family }: { family: FamilyLink }) {
  const t = useT("share");
  const tCommon = useT("common");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<Result>) =>
    startTransition(async () => {
      const result = await action();
      setError(result.error ?? null);
    });

  return (
    <section className="mt-5 grid gap-3 border-t pt-4">
      <div className="flex items-start gap-3">
        <span className="tone-sky grid size-9 shrink-0 place-items-center rounded-xl">
          <Eye className="size-4 text-[var(--tone-icon)]" />
        </span>
        <div className="grid gap-0.5">
          <h3 className="font-medium">{t("dialog.title")}</h3>
          <p className="text-sm text-muted-foreground">{t("dialog.description")}</p>
        </div>
      </div>
      {family.url ? (
        <>
          <input
            readOnly
            value={family.url}
            dir="ltr"
            className="h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2 text-sm"
            onFocus={(event) => event.currentTarget.select()}
          />
          {/* On a phone: Copy and New link side by side, Turn off centered under them. Wider: all three in a row. */}
          <div className="grid gap-2 sm:flex sm:flex-wrap">
            <div className="flex flex-wrap justify-center gap-2 sm:contents">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void navigator.clipboard.writeText(family.url!).then(() => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 2000);
                  });
                }}
              >
                {copied ? <Check /> : <Copy />}
                {copied ? tCommon("copied") : t("dialog.copy")}
              </Button>
              {family.canManage ? (
                <Button type="button" variant="ghost" disabled={pending} onClick={() => run(family.reset)}>
                  <RefreshCw />
                  {t("dialog.reset")}
                </Button>
              ) : null}
            </div>
            {family.canManage ? (
              <Button type="button" variant="ghost" className="justify-self-center" disabled={pending} onClick={() => run(family.turnOff)}>
                {t("dialog.turnOff")}
              </Button>
            ) : null}
          </div>
          {family.canManage ? <p className="text-xs text-muted-foreground">{t("dialog.resetHint")}</p> : null}
        </>
      ) : (
        <Button type="button" variant="outline" className="w-full sm:w-fit" disabled={pending} onClick={() => run(family.reset)}>
          <Link2 />
          {t("dialog.turnOn")}
        </Button>
      )}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </section>
  );
}
