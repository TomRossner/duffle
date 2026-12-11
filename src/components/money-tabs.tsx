"use client";

import { Tabs } from "@/components/ui/tabs";
import { MONEY_TAB_COOKIE } from "@/lib/constants";

export type MoneyTab = "actual" | "planned";

/** The Money page's tabs, remembering the open one in a cookie so a reload opens it again. */
export function MoneyTabs({
  defaultValue,
  className,
  children,
}: {
  defaultValue: MoneyTab;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tabs
      defaultValue={defaultValue}
      className={className}
      onValueChange={(value) => {
        document.cookie = `${MONEY_TAB_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      {children}
    </Tabs>
  );
}
