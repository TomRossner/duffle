"use client";

import { useRef, useState } from "react";

/**
 * One slide at a time, for the carousels: which slide shows, which way it came in from, arrow keys that
 * follow the page's direction, and a swipe. Spread `swipe` on the slides' container and put `onKeyDown`
 * on the bar with the tabs, whose ids are `${tabId}-${index}`.
 */
export function useCarousel(count: number, tabId: string) {
  const [current, setCurrent] = useState(0);
  // Which way the last move went, so the slide comes in from that side. None on first show.
  const [direction, setDirection] = useState<"next" | "previous" | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const go = (index: number) => {
    if (index < 0 || index >= count || index === current) return;
    setDirection(index > current ? "next" : "previous");
    setCurrent(index);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const target = current + (rtl ? -step : step);
    if (target < 0 || target >= count) return;
    go(target);
    // Keyboard focus follows the selected slide when it was on a tab.
    if ((event.target as HTMLElement).getAttribute("role") === "tab") document.getElementById(`${tabId}-${target}`)?.focus();
  };

  const swipe = {
    onPointerDown: (event: React.PointerEvent) => {
      // Dragging inside a field moves its cursor, and a dialog opened from a slide isn't part of it.
      const target = event.target as HTMLElement;
      const ignored = target.closest("input, textarea, select") || !event.currentTarget.contains(target);
      swipeStart.current = event.pointerType === "mouse" || ignored ? null : { x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event: React.PointerEvent) => {
      const start = swipeStart.current;
      swipeStart.current = null;
      if (!start) return;
      const dx = event.clientX - start.x;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(event.clientY - start.y) * 1.5) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      // Swiping toward the start shows the next slide, as on a page of cards.
      go(dx < 0 !== rtl ? current + 1 : current - 1);
    },
    onPointerCancel: () => {
      swipeStart.current = null;
    },
  };

  const slideClass =
    direction === null
      ? undefined
      : `animate-in fade-in duration-400 ease-out motion-reduce:animate-none ${direction === "next" ? "slide-in-from-end-[40%]" : "slide-in-from-start-[40%]"}`;

  return { current, go, onKeyDown, swipe, slideClass };
}
