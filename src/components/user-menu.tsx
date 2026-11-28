"use client";

import Link from "next/link";
import { Menu } from "@base-ui/react/menu";
import { CircleHelp, LogOut, UserRound } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { useT } from "@/i18n/client";
import { signOutAction } from "@/lib/actions/auth";

/** The avatar in the header: profile, help and signing out. */
export function UserMenu({ user }: { user: { id: string; name: string; imageKey: string | null } }) {
  const t = useT("nav");
  const tc = useT("common");
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={t("account")}
        className="group flex items-center gap-2 rounded-full p-0.5 pe-0.5 outline-none transition-colors hover:bg-secondary focus-visible:ring-4 focus-visible:ring-ring/30 sm:pe-3"
      >
        <Avatar
          name={user.name}
          userId={user.id}
          imageKey={user.imageKey}
          className="size-10 text-sm ring-2 ring-card sm:size-9 sm:text-xs"
        />
        <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">{user.name.split(" ")[0]}</span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" side="bottom" align="end" sideOffset={8}>
          <Menu.Popup className="menu-popup min-w-60">
            <div className="flex items-center gap-3 px-3 pt-2 pb-3">
              <Avatar name={user.name} userId={user.id} imageKey={user.imageKey} size="md" className="size-10 text-sm" />
              <p className="min-w-0 truncate font-medium">{user.name}</p>
            </div>
            <div className="mb-1 h-px bg-border" />
            <Menu.Item className="menu-item" render={<Link href="/profile" />}>
              <UserRound />
              {t("profile")}
            </Menu.Item>
            <Menu.Item className="menu-item" render={<Link href="/how-it-works" />}>
              <CircleHelp />
              {t("howItWorks")}
            </Menu.Item>
            <div className="my-1 h-px bg-border" />
            <form action={signOutAction}>
              <Menu.Item className="menu-item w-full text-destructive" nativeButton render={<button type="submit" />} closeOnClick={false}>
                <LogOut />
                {tc("signOut")}
              </Menu.Item>
            </form>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
