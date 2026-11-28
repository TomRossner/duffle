"use client";

import { useState } from "react";
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useT } from "@/i18n/client";
import { THEME_COLORS, THEME_COOKIE, themeAttribute, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const OPTIONS: { value: Theme; icon: LucideIcon }[] = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
];

/** Applies a theme right away, without a reload, and remembers it on this device for a year. */
function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const attribute = themeAttribute(theme);
  if (attribute) root.dataset.theme = attribute;
  else delete root.dataset.theme;
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;

  // Keep the phone's browser bar in step with the page.
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove());
  const add = (color: string, media?: string) => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = color;
    if (media) meta.media = media;
    document.head.appendChild(meta);
  };
  if (attribute) add(THEME_COLORS[attribute]);
  else {
    add(THEME_COLORS.light, "(prefers-color-scheme: light)");
    add(THEME_COLORS.dark, "(prefers-color-scheme: dark)");
  }
}

/** Light, dark, or follow the device: a three-way segmented control. */
export function ThemePicker({ initial, className }: { initial: Theme; className?: string }) {
  const t = useT("profile");
  const [theme, setTheme] = useState(initial);

  return (
    <div
      role="radiogroup"
      aria-label={t("appearance.title")}
      className={cn("grid grid-cols-3 gap-1 rounded-full bg-secondary/70 p-1 sm:max-w-sm", className)}
    >
      {OPTIONS.map(({ value, icon: Icon }) => {
        const selected = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => {
              setTheme(value);
              applyTheme(value);
            }}
            className={cn(
              "flex h-10 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium outline-none transition-all duration-200 focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-9",
              selected
                ? "bg-card text-foreground shadow-soft"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className={cn("size-4 transition-colors", selected && "text-primary")} aria-hidden />
            {t(`appearance.${value}`)}
          </button>
        );
      })}
    </div>
  );
}
