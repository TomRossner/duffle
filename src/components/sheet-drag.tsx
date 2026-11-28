"use client";

import { useEffect } from "react";

/** Phones only: on larger screens dialogs are centered cards, not sheets. */
const PHONE = "(max-width: 39.99rem)";
/** Pixels a finger moves before we decide whether it's a drag down or something else. */
const DECIDE_PX = 8;
const SNAP_BACK = "transform 260ms cubic-bezier(0.2, 0.9, 0.3, 1)";

/**
 * Lets every bottom sheet (any `.dialog-popup`) be dragged down to close on phones.
 * Mounted once; it listens on the document so each dialog needs no changes.
 * A drag starts only when the sheet (and anything scrollable under the finger) is
 * scrolled to the top, so scrolling a long form still works. Closing goes through
 * an Escape key press, which every Base UI dialog already handles.
 */
export function SheetDrag() {
  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    let sheet: HTMLElement | null = null;
    let backdrop: HTMLElement | null = null;
    let startX = 0;
    let startY = 0;
    // Recent finger positions, to tell a quick flick from a slow pull.
    let samples: { y: number; t: number }[] = [];
    let dy = 0;
    let state: "idle" | "deciding" | "dragging" = "idle";

    const scrolledDown = (from: Element, to: HTMLElement) => {
      for (let el: Element | null = from; el; el = el.parentElement) {
        if (el.scrollTop > 0) return true;
        if (el === to) break;
      }
      return false;
    };

    const reset = () => {
      state = "idle";
      sheet = null;
      backdrop = null;
      dy = 0;
    };

    const onStart = (event: TouchEvent) => {
      if (!phone.matches || event.touches.length !== 1) return;
      const target = event.target as Element | null;
      const popup = target?.closest<HTMLElement>(".dialog-popup");
      if (!popup || !target) return;
      // Typing, sliders and anything that opts out keep their own gestures.
      if (target.closest("input, textarea, select, [contenteditable=true], [data-no-sheet-drag]")) return;
      if (scrolledDown(target, popup)) return;
      sheet = popup;
      const backdrops = document.querySelectorAll<HTMLElement>(".dialog-backdrop");
      backdrop = backdrops[backdrops.length - 1] ?? null;
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
      samples = [];
      state = "deciding";
    };

    const onMove = (event: TouchEvent) => {
      if (state === "idle" || !sheet) return;
      const x = event.touches[0].clientX - startX;
      const y = event.touches[0].clientY - startY;
      if (state === "deciding") {
        if (Math.abs(x) < DECIDE_PX && Math.abs(y) < DECIDE_PX) return;
        // Only a mostly-vertical pull downwards becomes a drag; anything else is left alone.
        if (y <= 0 || Math.abs(x) > y) return reset();
        state = "dragging";
        sheet.style.transition = "none";
        if (backdrop) backdrop.style.transition = "none";
      }
      event.preventDefault();
      dy = Math.max(0, y - DECIDE_PX);
      const now = performance.now();
      samples.push({ y: dy, t: now });
      while (samples.length > 2 && now - samples[1].t > 100) samples.shift();
      sheet.style.transform = `translateY(${dy}px)`;
      if (backdrop) backdrop.style.opacity = String(Math.max(0.2, 1 - dy / sheet.offsetHeight));
    };

    const onEnd = () => {
      if (state !== "dragging" || !sheet) return reset();
      const el = sheet;
      const bd = backdrop;
      const first = samples[0];
      const last = samples[samples.length - 1];
      // px per ms over the last ~100ms of the gesture.
      const speed = first && last && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
      const close = dy > Math.min(140, el.offsetHeight * 0.3) || (speed > 0.4 && dy > 30);
      const clear = () => {
        el.style.transition = el.style.transform = "";
        if (bd) bd.style.transition = bd.style.opacity = "";
      };
      if (close) {
        el.style.transition = "transform 200ms cubic-bezier(0.4, 0, 1, 1)";
        el.style.transform = "translateY(100%)";
        if (bd) {
          bd.style.transition = "opacity 200ms";
          bd.style.opacity = "0";
        }
        // The dialog hands focus back to its trigger; after a simulated Escape the browser
        // treats that as keyboard focus and shows a focus ring, which a touch user didn't ask for.
        const dropReturnedFocus = (focus: FocusEvent) => {
          if (!el.contains(focus.target as Node)) (focus.target as HTMLElement).blur?.();
        };
        document.addEventListener("focusin", dropReturnedFocus);
        setTimeout(() => document.removeEventListener("focusin", dropReturnedFocus), 600);
        el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
        // If the dialog refused to close (say, while saving), bring it back.
        setTimeout(() => {
          if (el.isConnected && !el.hasAttribute("data-ending-style")) {
            el.style.transition = SNAP_BACK;
            el.style.transform = "";
            if (bd) bd.style.opacity = "";
            setTimeout(clear, 280);
          }
        }, 320);
      } else {
        el.style.transition = SNAP_BACK;
        el.style.transform = "";
        if (bd) {
          bd.style.transition = "opacity 260ms";
          bd.style.opacity = "";
        }
        setTimeout(clear, 280);
      }
      reset();
    };

    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd);
    document.addEventListener("touchcancel", onEnd);
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  return null;
}
