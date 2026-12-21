import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";

/** The line that closes a page: the logo, what Packstork is for, and the copyright. */
export async function SiteFooter({ inApp = false }: { /** On signed-in pages: links the guide and clears the phone tab bar. */ inApp?: boolean }) {
  const [t, tn] = await Promise.all([getT("guide"), getT("nav")]);
  const links = [
    ...(inApp ? [{ href: "/how-it-works", label: tn("howItWorks") }] : []),
    { href: "/privacy", label: tn("privacy") },
    { href: "/terms", label: tn("terms") },
  ];
  return (
    <footer
      className={cn(
        "mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-x-6 gap-y-3 px-4 py-8 text-center text-sm text-muted-foreground sm:flex-row sm:text-start",
        inApp ? "pb-28 sm:pb-8" : "sm:px-6",
      )}
    >
      <Wordmark className="opacity-80" />
      <div className="flex flex-col items-center gap-x-5 gap-y-2 sm:flex-row sm:flex-wrap sm:justify-end">
        <p>{t("landing.footer")}</p>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="rounded-md font-medium underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-4 focus-visible:ring-ring/30"
          >
            {label}
          </Link>
        ))}
        <p dir="ltr">© {new Date().getFullYear()} Packstork</p>
      </div>
    </footer>
  );
}
