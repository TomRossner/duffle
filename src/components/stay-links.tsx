"use client";

import { useState } from "react";
import { ExternalLink, Link2, Plus, X } from "lucide-react";
import { FieldGroup } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** Matches MAX_STAY_LINKS on the server. */
const MAX_LINKS = 10;

/** "https://www.booking.com/hotel/..." as "booking.com", the part worth reading at a glance. */
export function linkLabel(href: string) {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

/** The stay's links as rows of inputs, each sent as a "link" field. Starts with one empty row. */
export function StayLinksField({ defaultLinks = [] }: { defaultLinks?: string[] }) {
  const t = useT("schedule");
  // Keys keep each input's own state when a row above it is removed.
  const [rows, setRows] = useState(() =>
    (defaultLinks.length > 0 ? defaultLinks : [""]).map((value, index) => ({ key: index, value })),
  );
  const [nextKey, setNextKey] = useState(rows.length);

  return (
    <FieldGroup label={t("form.links")}>
      <div className="grid gap-2">
        {rows.map((row, index) => (
          <div key={row.key} className="flex items-center gap-1.5">
            <Input
              name="link"
              // Not type="url", which would refuse "booking.com/..."; the server adds the https://.
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder={t("form.linkPlaceholder")}
              aria-label={t("form.linkNumber", { number: index + 1 })}
              defaultValue={row.value}
            />
            {rows.length > 1 || row.value ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="shrink-0"
                aria-label={t("form.removeLink")}
                onClick={() => {
                  const left = rows.filter((other) => other.key !== row.key);
                  // Removing the only link leaves a fresh, empty row to type into.
                  if (left.length === 0) {
                    left.push({ key: nextKey, value: "" });
                    setNextKey(nextKey + 1);
                  }
                  setRows(left);
                }}
              >
                <X />
              </Button>
            ) : null}
          </div>
        ))}
        {rows.length < MAX_LINKS ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="w-fit"
            onClick={() => {
              setRows([...rows, { key: nextKey, value: "" }]);
              setNextKey(nextKey + 1);
            }}
          >
            <Plus />
            {t("form.addLink")}
          </Button>
        ) : null}
      </div>
    </FieldGroup>
  );
}

/** The links as chips that open in a new tab. */
export function StayLinkChips({ links, className }: { links: string[]; className?: string }) {
  if (links.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {links.map((href) => (
        <li key={href} className="min-w-0">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            title={href}
            className="flex min-w-0 items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground transition-colors hover:bg-[color-mix(in_oklch,var(--secondary),var(--primary)_12%)]"
          >
            <Link2 className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{linkLabel(href)}</span>
            <ExternalLink className="size-3 shrink-0 opacity-60" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
