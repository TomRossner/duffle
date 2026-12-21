import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import { GoogleSignIn } from "@/components/google-sign-in";
import { LanguagePicker } from "@/components/language-picker";
import { SeasonArt } from "@/components/season-art";
import { Wordmark } from "@/components/wordmark";
import { getT } from "@/i18n/server";
import { seasonToday } from "@/lib/season";
import { cn } from "@/lib/utils";

/**
 * Shared layout for signing in, creating an account and the password and email pages.
 * On large screens a seasonal panel sits beside the form; on phones the form comes first.
 */
export async function AuthShell({
  title,
  description,
  callbackUrl,
  wide = false,
  google = true,
  notices,
  footer,
  children,
}: {
  title: string;
  description: string;
  callbackUrl?: string;
  /** A wider card, for longer forms. */
  wide?: boolean;
  /** Offer "Continue with Google" above the form. */
  google?: boolean;
  /** Messages shown above the sign-in options. */
  notices?: React.ReactNode;
  /** A line under the card, such as the link to the other page. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [t, tg] = await Promise.all([getT("auth"), getT("guide")]);
  const season = seasonToday();
  return (
    <div data-season={season} className="atmo-wash flex min-h-dvh w-full lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,40rem)]">
      <aside className="atmo-hero relative isolate m-4 hidden overflow-hidden rounded-[2rem] shadow-soft ring-1 ring-foreground/[0.04] lg:flex lg:flex-col lg:justify-between lg:p-10">
        <SeasonArt season={season} className="absolute inset-x-0 bottom-0 -z-10 h-[55%] w-full" />
        <Link href="/" aria-label={t("home")} className="w-fit">
          <Wordmark />
        </Link>
        <div className="mb-[38%] max-w-md">
          <h2 className="font-heading text-4xl leading-tight font-semibold tracking-tight text-balance text-foreground">
            {tg("landing.heading")}
          </h2>
          <p className="mt-3 text-lg text-pretty text-foreground/70">{tg("landing.intro")}</p>
        </div>
      </aside>

      <main className="flex w-full flex-col px-4 py-4 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" aria-label={t("home")} className="lg:invisible">
            <Wordmark />
          </Link>
          <LanguagePicker compact />
        </div>
        <div className="flex flex-1 items-start justify-center py-8 sm:items-center">
          <div className={cn("grid w-full animate-fade-up content-start gap-6", wide ? "max-w-xl" : "max-w-md")}>
            <div className="grid gap-6 rounded-[1.75rem] bg-card p-6 shadow-lift ring-1 ring-foreground/[0.05] sm:p-8">
              <div className="grid gap-1.5">
                <h1 className="font-heading text-3xl font-semibold tracking-tight">{title}</h1>
                <p className="text-pretty text-muted-foreground">{description}</p>
              </div>
              {notices}
              {google ? (
                <>
                  <GoogleSignIn callbackUrl={callbackUrl} />
                  <div className="flex items-center gap-3 text-xs text-muted-foreground" role="separator">
                    <span className="h-px flex-1 bg-border" />
                    {t("orEmail")}
                    <span className="h-px flex-1 bg-border" />
                  </div>
                </>
              ) : null}
              {children}
            </div>
            {footer ? <p className="text-center text-sm text-muted-foreground">{footer}</p> : null}
            {google ? (
              <p className="text-center text-xs text-pretty text-muted-foreground">
                {t.rich("legalNote", {
                  terms: (chunks) => <AuthLink href="/terms">{chunks}</AuthLink>,
                  privacy: (chunks) => <AuthLink href="/privacy">{chunks}</AuthLink>,
                })}
              </p>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}

export function AuthNotice({ tone = "info", children }: { tone?: "info" | "error"; children: React.ReactNode }) {
  const Icon = tone === "error" ? CircleAlert : CircleCheck;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-2xl px-3.5 py-3 text-sm",
        tone === "error" ? "bg-destructive/10 text-destructive" : "bg-done text-done-foreground",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}

/** A small heading that splits a long form into sections. */
export function AuthSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-3 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">{title}</legend>
      {children}
    </fieldset>
  );
}

export function AuthLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-medium text-primary underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
