"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { ChevronRight, CircleHelp, LogOut, UserRound, type LucideIcon } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { useT } from "@/i18n/client";
import { signOutAction } from "@/lib/actions/auth";

type User = { id: string; name: string; imageKey: string | null };

const triggerClass =
  "group flex items-center gap-2 rounded-full p-0.5 pe-0.5 outline-none transition-colors hover:bg-secondary focus-visible:ring-4 focus-visible:ring-ring/30 sm:pe-3";

function TriggerFace({ user }: { user: User }) {
  return (
    <>
      <Avatar
        name={user.name}
        userId={user.id}
        imageKey={user.imageKey}
        className="size-10 text-sm ring-2 ring-card sm:size-9 sm:text-xs"
      />
      <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">{user.name.split(" ")[0]}</span>
    </>
  );
}

/**
 * The avatar in the header: profile, help and signing out. A dropdown on larger screens; on phones a
 * bottom sheet like the app's other panels, within thumb reach and dragged down to close.
 */
export function UserMenu({ user }: { user: User }) {
  return (
    <>
      <div className="sm:hidden">
        <AccountSheet user={user} />
      </div>
      <div className="hidden sm:block">
        <AccountDropdown user={user} />
      </div>
    </>
  );
}

function AccountDropdown({ user }: { user: User }) {
  const t = useT("nav");
  const tc = useT("common");
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={t("account")} className={triggerClass}>
        <TriggerFace user={user} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" side="bottom" align="end" sideOffset={8}>
          <Menu.Popup className="menu-popup min-w-60">
            <div className="flex items-center gap-3 px-3 pt-2 pb-3">
              <Avatar name={user.name} userId={user.id} imageKey={user.imageKey} size="md" className="size-10 text-sm" />
              <p className="min-w-0 truncate font-medium"><bdi>{user.name}</bdi></p>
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

function AccountSheet({ user }: { user: User }) {
  const t = useT("nav");
  const tc = useT("common");
  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const links: { href: string; label: string; icon: LucideIcon; tone: string }[] = [
    { href: "/profile", label: t("profile"), icon: UserRound, tone: "tone-emerald" },
    { href: "/how-it-works", label: t("howItWorks"), icon: CircleHelp, tone: "tone-sky" },
  ];

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label={t("account")} className={triggerClass}>
        <TriggerFace user={user} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Viewport className="dialog-viewport">
          <Dialog.Popup
            className="dialog-popup"
            ref={popupRef}
            // Keyboard users start on the first item; a tap focuses the sheet itself, so no ring shows.
            initialFocus={(type) => (type === "keyboard" ? true : popupRef.current)}
          >
            <div className="mb-5 flex items-center gap-3">
              <Avatar name={user.name} userId={user.id} imageKey={user.imageKey} size="md" className="size-12 text-base" />
              <Dialog.Title className="min-w-0 truncate font-heading text-lg font-semibold"><bdi>{user.name}</bdi></Dialog.Title>
            </div>
            <div className="grid gap-2">
              {links.map(({ href, label, icon: Icon, tone }, index) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  style={{ "--i": index } as React.CSSProperties}
                  className="stagger flex animate-fade-up items-center gap-3 rounded-2xl bg-surface p-3 font-medium transition-colors hover:bg-secondary/70"
                >
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">{label}</span>
                  <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" aria-hidden />
                </Link>
              ))}
            </div>
            <form action={signOutAction} className="mt-4">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
              >
                <LogOut className="size-4" aria-hidden />
                {tc("signOut")}
              </button>
            </form>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
