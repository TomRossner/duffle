"use client";

import { useState, useSyncExternalStore } from "react";
import { CircleCheck, Download, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { getInstallState, promptInstall, subscribeInstallState, type InstallState } from "@/lib/install-prompt";

/** The profile page's install control: the browser's install dialog where there is one, otherwise how to do it by hand. */
export function InstallApp() {
  const t = useT("profile");
  // The server can't know the device, so it renders nothing here and the browser fills it in.
  const state = useSyncExternalStore<InstallState | null>(subscribeInstallState, getInstallState, () => null);
  const [busy, setBusy] = useState(false);

  if (state === null) return <div className="h-9" aria-hidden />;

  if (state === "installed") {
    return (
      <p className="flex items-center gap-2 text-sm font-medium">
        <CircleCheck className="size-4 text-primary" aria-hidden />
        {t("install.installed")}
      </p>
    );
  }

  if (state === "prompt") {
    return (
      <Button
        className="h-11 w-full gap-2 px-4 text-base sm:h-9 sm:w-auto sm:text-sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await promptInstall();
          } finally {
            setBusy(false);
          }
        }}
      >
        <Download />
        {t("install.button")}
      </Button>
    );
  }

  if (state === "ios") {
    return (
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <Share className="mt-0.5 size-4 shrink-0" aria-hidden />
        {t("install.ios")}
      </p>
    );
  }

  return <p className="text-sm text-muted-foreground">{t("install.manual")}</p>;
}
