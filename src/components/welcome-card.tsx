import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { Season } from "@/lib/season";
import { CircleHelp, Luggage, MapPinned, Plus, UserPlus } from "lucide-react";
import { SeasonArt } from "@/components/season-art";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";

const steps: { icon: LucideIcon; key: "create" | "group" | "plan" | "pack" }[] = [
  { icon: Plus, key: "create" },
  { icon: UserPlus, key: "group" },
  { icon: MapPinned, key: "plan" },
  { icon: Luggage, key: "pack" },
];

/** First-run guide on the Trips page, shown until the traveler has a trip. */
export async function WelcomeCard({ name, season }: { name?: string | null; season: Season }) {
  const t = await getT("trips");
  const firstName = name?.trim().split(/\s+/)[0];
  return (
    <section className="relative grid animate-fade-up gap-6 overflow-hidden rounded-[2rem] bg-card p-6 shadow-soft ring-1 ring-foreground/[0.05] sm:p-10">
      <div className="atmo-hero pointer-events-none absolute inset-x-0 top-0 -z-0 h-52 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]" aria-hidden>
        <SeasonArt season={season} className="absolute inset-0 h-full w-full opacity-70" />
      </div>
      <div className="relative h-20 sm:h-24" aria-hidden />
      <div className="relative grid gap-1">
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {firstName ? t("welcome.titleNamed", { name: firstName }) : t("welcome.title")}
        </h2>
        <p className="text-muted-foreground">{t("welcome.intro")}</p>
      </div>
      <ol className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <li key={step.key} className="flex gap-3 rounded-2xl bg-surface p-4">
              <span className="relative grid size-10 shrink-0 place-items-center rounded-2xl bg-card text-primary shadow-soft">
                <Icon className="size-5" />
                <span className="absolute -top-1.5 -end-1.5 grid size-5 place-items-center rounded-full bg-primary text-[0.6875rem] font-semibold text-primary-foreground">
                  {index + 1}
                </span>
              </span>
              <div className="grid gap-0.5">
                <p className="font-medium">{t(`welcome.${step.key}Title`)}</p>
                <p className="text-sm text-muted-foreground">{t(`welcome.${step.key}Body`)}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="relative grid gap-2 sm:flex">
        <Button nativeButton={false} size="lg" variant="cta" render={<Link href="/trips/new" />}>
          <Plus />
          {t("welcome.createFirst")}
        </Button>
        <Button nativeButton={false} size="lg" variant="outline" render={<Link href="/how-it-works" />}>
          <CircleHelp />
          {t("list.howItWorks")}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {t("welcome.inviteHint")}
      </p>
    </section>
  );
}
