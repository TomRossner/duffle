"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** A row of chips that highlights one after another while active, to show what is being looked at. */
export function CyclingChips({ items, active }: { items: string[]; active: boolean }) {
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (!active || items.length < 2) return;
    const timer = window.setInterval(() => setLit((index) => (index + 1) % items.length), 1800);
    return () => window.clearInterval(timer);
  }, [active, items.length]);

  return (
    <span className="flex flex-wrap gap-1">
      {items.map((item, index) => (
        <span
          key={item}
          className={cn(
            "rounded-full px-2 py-0.5 text-xs transition-colors duration-500 motion-reduce:transition-none",
            active && index === lit ? "bg-primary/15 text-foreground ring-1 ring-primary/30" : "bg-secondary text-muted-foreground",
          )}
        >
          <bdi>{item}</bdi>
        </span>
      ))}
    </span>
  );
}
