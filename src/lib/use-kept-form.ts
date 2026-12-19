"use client";

import { startTransition, useEffect, useRef } from "react";

/**
 * Keeps what was typed when a save fails. React resets a form after every `action` submit, so a rejected save
 * used to clear the fields. This sends the form from `onSubmit` instead, and resets it only after a save
 * that worked, as before. The form keeps its `action` too, so it still posts before the page has hydrated.
 *
 *   const [formRef, onSubmit] = useKeptForm(formAction, state);
 *   <form ref={formRef} action={formAction} onSubmit={onSubmit}>
 */
export function useKeptForm(
  formAction: (formData: FormData) => void,
  state: unknown,
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void,
) {
  const ref = useRef<HTMLFormElement>(null);
  const sent = useRef(false);

  useEffect(() => {
    if (!sent.current) return;
    sent.current = false;
    if (state && typeof state === "object" && "ok" in state && state.ok) ref.current?.reset();
  }, [state]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    onSubmit?.(event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, submitter);
    sent.current = true;
    startTransition(() => formAction(formData));
  }

  return [ref, submit] as const;
}
