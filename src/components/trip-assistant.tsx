"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { applyAssistantChanges, askAssistant, discardAssistantRequest } from "@/lib/actions/assistant";

/** Refreshes the page while an answer is being written. */
export function AssistantPoller() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 2000);
    return () => window.clearInterval(timer);
  }, [router]);
  return null;
}

/** The question box, with examples to start from. `prefill` sets the text from outside ("Ask Packstork to fill these"). */
export function AskAssistantForm({ tripId, disabled }: { tripId: string; disabled: boolean }) {
  const t = useT("assistant");
  const [text, setText] = useState("");
  const [state, action, pending] = useActionState(async (previous: unknown, formData: FormData) => {
    const result = await askAssistant(tripId, previous, formData);
    if ("ok" in result) setText("");
    return result;
  }, null);
  const box = useRef<HTMLTextAreaElement>(null);
  // "Ask Packstork to fill these" fills the box from the What's missing card.
  useEffect(() => {
    const fill = (event: Event) => {
      setText((event as CustomEvent<string>).detail);
      box.current?.focus();
    };
    window.addEventListener("assistant:prefill", fill);
    return () => window.removeEventListener("assistant:prefill", fill);
  }, []);
  const examples = [t("ask.example1"), t("ask.example2"), t("ask.example3"), t("ask.example4")];
  return (
    <form action={action} className="grid gap-3">
      <label htmlFor="assistant-request" className="text-sm font-medium">
        {t("ask.label")}
      </label>
      <textarea
        ref={box}
        id="assistant-request"
        name="request"
        rows={3}
        maxLength={600}
        required
        disabled={disabled}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) event.currentTarget.form?.requestSubmit();
        }}
        placeholder={t("ask.placeholder")}
        className="w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
      />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">{t("ask.examples")}</span>
        {examples.map((example) => (
          <button
            key={example}
            type="button"
            disabled={disabled}
            onClick={() => {
              setText(example);
              box.current?.focus();
            }}
            className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{t("ask.privacy")}</p>
        <Button type="submit" variant="cta" disabled={disabled || pending || text.trim().length < 3}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
          {pending ? t("ask.sending") : t("ask.submit")}
        </Button>
      </div>
      {state && "error" in state ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

/** Fills the question box with a request, for "Ask Packstork to fill these". */
export function PrefillButton({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        window.dispatchEvent(new CustomEvent("assistant:prefill", { detail: text }));
        document.getElementById("assistant-request")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }}
    >
      {children}
    </Button>
  );
}

/**
 * The tick boxes of a proposal's changes and its two buttons. The changes are rendered by the page
 * (`items`, in order); already added ones show as added and can't be ticked.
 */
export function ProposalChanges({ requestId, items, applied }: { requestId: string; items: React.ReactNode[]; applied: number[] }) {
  const t = useT("assistant");
  const open = items.map((_, index) => index).filter((index) => !applied.includes(index));
  const [ticked, setChosen] = useState<number[]>(open);
  // Changes added since the boxes were ticked drop out of the choice.
  const chosen = ticked.filter((index) => open.includes(index));
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const run = (work: () => Promise<{ error?: string } | { ok: true }>) =>
    startTransition(async () => {
      setError(null);
      const result = await work();
      if ("error" in result && result.error) setError(result.error);
      else router.refresh();
    });

  return (
    <div className="grid gap-3">
      <ul className="grid gap-2">
        {items.map((item, index) => {
          const done = applied.includes(index);
          const id = `${requestId}-${index}`;
          return (
            <li key={id} className="flex gap-3 rounded-lg border p-3">
              {done ? (
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground" aria-label={t("ops.added")}>
                  <Check className="size-3" aria-hidden />
                </span>
              ) : (
                <input
                  id={id}
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                  checked={chosen.includes(index)}
                  onChange={(event) => setChosen((list) => (event.target.checked ? [...list, index] : list.filter((value) => value !== index)))}
                />
              )}
              <label htmlFor={done ? undefined : id} className="min-w-0 flex-1">
                {item}
              </label>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        {open.length > 0 ? (
          <Button variant="cta" disabled={pending || chosen.length === 0} onClick={() => run(() => applyAssistantChanges(requestId, chosen))}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {t("actions.add", { count: chosen.length })}
          </Button>
        ) : null}
        {open.length > 0 ? (
          <Button variant="ghost" disabled={pending} onClick={() => run(() => discardAssistantRequest(requestId))}>
            {t("actions.dismiss")}
          </Button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Dismiss for an answer with no changes to add. */
export function DismissButton({ requestId }: { requestId: string }) {
  const t = useT("assistant");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await discardAssistantRequest(requestId);
          router.refresh();
        })
      }
    >
      {t("actions.dismiss")}
    </Button>
  );
}
