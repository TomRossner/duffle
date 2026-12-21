"use client";

import { useEffect } from "react";

/**
 * Focuses a field on wider screens only, without scrolling to it. On a phone, focus would open the
 * keyboard and scroll past what's above the field (on New trip, the "Plan it with Packstork" card).
 */
export function FocusOnWideScreens({ id }: { id: string }) {
  useEffect(() => {
    if (!window.matchMedia("(min-width: 640px) and (pointer: fine)").matches) return;
    (document.getElementById(id) as HTMLElement | null)?.focus({ preventScroll: true });
  }, [id]);
  return null;
}
