"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { DeleteDialog } from "@/components/delete-dialog";
import { useCloseFormDialog } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { useKeptForm } from "@/lib/use-kept-form";

type ActionState = { error?: string; ok?: boolean; token?: string; message?: string; devLink?: string } | null | undefined;

export function ActionForm({
  action,
  children,
  submitLabel,
  submitIcon,
  submitVariant = "default",
  className,
  onSaved,
  onSubmit,
  messageAsText = false,
}: {
  // Actions declare their own state type and ignore the previous state, so accept any of them.
  action: (state: never, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel: string;
  submitIcon?: React.ReactNode;
  /** "cta" for a page's main action, like creating a trip. */
  submitVariant?: "default" | "cta";
  className?: string;
  onSaved?: () => void;
  /** Runs before the action; calling preventDefault() on the event keeps it from being sent. */
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  /** Show a successful result's message as text above the button (e.g. "check your email"), not inside it. */
  messageAsText?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    action as (state: ActionState, formData: FormData) => Promise<ActionState>,
    null,
  );

  const t = useT("ui");
  const tCommon = useT("common");
  const closeDialog = useCloseFormDialog();
  const [keptRef, keptSubmit] = useKeptForm(formAction, state, onSubmit);
  useEffect(() => {
    if (!state?.ok) return;
    onSaved?.();
    // Keep the dialog open when the result has something to show (a message or a link).
    if (!state.message && !state.devLink && !state.token) closeDialog?.();
  }, [state, onSaved, closeDialog]);
  const flashed = useSavedFlash(state, tCommon("saved"));
  const savedText = messageAsText || state?.devLink || state?.token ? null : flashed;

  return (
    <form ref={keptRef} action={formAction} onSubmit={keptSubmit} className={className ?? "grid gap-3"}>
      {children}
      {state?.error ? (
        <p role="alert" className="animate-fade-in rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state?.message && !savedText && (messageAsText || state.devLink || state.token) ? (
        <p className="text-sm">{state.message}</p>
      ) : null}
      {state?.devLink ? (
        <p className="text-sm">
          <a href={state.devLink} className="underline">
            {t("openEmailLink")}
          </a>
          <span className="text-muted-foreground">{t("smtpNote")}</span>
        </p>
      ) : null}
      {state?.token ? <CopyInvite token={state.token} /> : null}
      <Button type="submit" variant={submitVariant} size="lg" disabled={pending} className="mt-1">
        {pending ? (
          tCommon("saving")
        ) : savedText ? (
          <SavedLabel text={savedText} />
        ) : (
          <>
            {submitIcon}
            {submitLabel}
          </>
        )}
      </Button>
    </form>
  );
}

/**
 * After a successful save, the text a submit button shows for a moment: the result's own message, or "Saved".
 * Returns null otherwise, and again 2.5 s later. Every form's save button uses it.
 */
export function useSavedFlash(state: object | null | undefined, fallback: string) {
  // The result whose moment has run out; a new result shows again.
  const [expired, setExpired] = useState<typeof state>(null);
  useEffect(() => {
    if (!isOk(state)) return;
    const timer = window.setTimeout(() => setExpired(state), 2500);
    return () => window.clearTimeout(timer);
  }, [state]);
  if (!isOk(state) || state === expired) return null;
  return (typeof state.message === "string" ? state.message : fallback).replace(/\.$/, "");
}

/** Whether an action's result is a success; results come in several shapes, like { error } or { ok, message }. */
function isOk(state: object | null | undefined): state is { ok: true; message?: unknown } {
  return Boolean(state && "ok" in state && state.ok);
}

/** "Saved" with a tick, inside a submit button. */
export function SavedLabel({ text }: { text: string }) {
  return (
    <span role="status" className="inline-flex animate-fade-in items-center gap-1.5">
      <Check />
      {text}
    </span>
  );
}

export function CopyInvite({ token }: { token: string }) {
  const t = useT("ui");
  const tCommon = useT("common");
  const link = `/invite/${token}`;
  return (
    <div className="grid gap-2 rounded-lg bg-muted p-3">
      <p className="text-sm">{t("inviteLinkHint")}</p>
      <div className="flex gap-2">
        <input
          readOnly
          value={link}
          dir="ltr"
          className="h-8 min-w-0 flex-1 rounded-lg border border-input bg-background px-2 text-sm"
          onFocus={(event) => event.currentTarget.select()}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const absolute = `${window.location.origin}${link}`;
            void navigator.clipboard.writeText(absolute);
          }}
        >
          {tCommon("copy")}
        </Button>
      </div>
    </div>
  );
}

export function InlineAction({
  action,
  label,
  variant = "ghost",
  confirmMessage,
  fullWidthOnMobile = false,
  fullWidth = false,
}: {
  action: () => Promise<{ error?: string } | void>;
  label: string;
  variant?: "default" | "ghost" | "destructive" | "outline" | "secondary";
  confirmMessage?: string;
  fullWidthOnMobile?: boolean;
  fullWidth?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    async () => {
      const result = await action();
      if (result && "error" in result && result.error) return { error: result.error };
      return null;
    },
    null as { error?: string } | null,
  );
  const t = useT("ui");
  const formRef = useRef<HTMLFormElement>(null);
  const [confirming, setConfirming] = useState(false);
  // Destructive actions always ask first and carry a bin icon.
  const destructive = variant === "destructive";
  const needsConfirm = Boolean(confirmMessage) || destructive;
  const Icon = destructive ? Trash2 : null;

  return (
    <>
      <form ref={formRef} action={formAction} className={fullWidth ? "grid" : fullWidthOnMobile ? "block sm:inline" : "inline"}
      >
        <Button
          type="button"
          variant={variant}
          size={fullWidth ? "default" : "sm"}
          className={fullWidth ? "w-full" : fullWidthOnMobile ? "w-full sm:w-auto" : undefined}
          disabled={pending}
          onClick={() => {
            if (needsConfirm) setConfirming(true);
            else formRef.current?.requestSubmit();
          }}
        >
          {Icon ? <Icon /> : null}
          {label}
        </Button>
        {state?.error ? <span className="ms-2 text-xs text-destructive">{state.error}</span> : null}
      </form>
      {needsConfirm ? (
        <DeleteDialog
          open={confirming}
          onOpenChange={setConfirming}
          message={confirmMessage ?? t("confirmGeneric")}
          confirmLabel={label}
          pending={pending}
          onConfirm={() => {
            setConfirming(false);
            formRef.current?.requestSubmit();
          }}
        />
      ) : null}
    </>
  );
}
