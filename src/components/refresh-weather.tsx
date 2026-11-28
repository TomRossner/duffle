"use client";

import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarClock, CircleAlert, CircleCheck, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { refreshWeather } from "@/lib/actions/weather";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** How long the result stays on screen; errors linger a little longer so there's time to read them. */
const MESSAGE_MS = 5000;
const ERROR_MS = 8000;

export function RefreshWeather({ tripId }: { tripId: string }) {
  const t = useT("weather");
  const tCommon = useT("common");
  const [state, formAction, pending] = useActionState(async () => refreshWeather(tripId), null);
  // Each run returns a new state object; remember which one has been dismissed or timed out.
  const [dismissed, setDismissed] = useState<typeof state>(null);
  const saved = state && "saved" in state ? (state.saved ?? 0) : 0;
  const message = state?.error
    ? { tone: "error" as const, text: state.error }
    : state?.notice
      ? { tone: "notice" as const, text: state.notice }
      : saved > 0
        ? { tone: "saved" as const, text: t("saved", { count: saved }) }
        : null;
  const showing = message && state !== dismissed && !pending;
  const tone = message?.tone;

  useEffect(() => {
    if (!state || !tone) return;
    const timer = setTimeout(() => setDismissed(state), tone === "error" ? ERROR_MS : MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [state, tone]);

  const Icon = message?.tone === "error" ? CircleAlert : message?.tone === "notice" ? CalendarClock : CircleCheck;

  return (
    <form action={formAction} className="w-full sm:w-auto">
      <Button type="submit" variant="cta" disabled={pending} className="w-full sm:w-auto">
        <RefreshCw className={cn("size-4", pending && "animate-spin")} />
        {pending ? t("loading") : t("load")}
      </Button>
      {/* The result floats at the bottom of the screen, so showing it never moves the page. */}
      {showing
        ? createPortal(
            <div
              role={message.tone === "error" ? "alert" : "status"}
              className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md animate-fade-up items-start gap-3 rounded-2xl bg-card px-4 py-3 text-sm text-card-foreground shadow-lift ring-1 ring-foreground/[0.08] sm:bottom-6"
            >
              <Icon
                className={cn(
                  "mt-0.5 size-4 shrink-0",
                  message.tone === "error" ? "text-destructive" : message.tone === "saved" ? "text-success" : "text-primary",
                )}
                aria-hidden
              />
              <p className="min-w-0 flex-1">{message.text}</p>
              <button
                type="button"
                onClick={() => setDismissed(state)}
                aria-label={tCommon("close")}
                className="-my-1 -me-2 grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>,
            document.body,
          )
        : null}
    </form>
  );
}
