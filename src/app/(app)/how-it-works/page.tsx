import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Hanger } from "@/components/icons/hanger";
import {
  BedDouble,
  Bell,
  CalendarDays,
  CloudSun,
  FileText,
  House,
  IdCard,
  ListChecks,
  Luggage,
  Map,
  MapPinned,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserPlus,
  UserRound,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT("guide");
  return { title: `${t("how.metaTitle")} · Packstork`, description: t("how.metaDescription") };
}

/** A card's copy lives at `<group>.<id>.title`, `.body`, and `.p1`…`.p<points>` in the guide messages. */
type Feature = { id: string; icon: LucideIcon; points: number; tone: string };

const steps: { id: string; icon: LucideIcon; tone: string }[] = [
  { id: "create", icon: Plus, tone: "tone-orange" },
  { id: "group", icon: UserPlus, tone: "tone-sky" },
  { id: "plan", icon: MapPinned, tone: "tone-emerald" },
  { id: "pack", icon: Luggage, tone: "tone-amber" },
];

// The same colours as the trip menu, so each part is recognisable in both places.
const tripSections: Feature[] = [
  { id: "overview", icon: House, points: 6, tone: "tone-emerald" },
  { id: "map", icon: Map, points: 2, tone: "tone-teal" },
  { id: "weather", icon: CloudSun, points: 4, tone: "tone-sky" },
  { id: "schedule", icon: CalendarDays, points: 5, tone: "tone-indigo" },
  { id: "stays", icon: BedDouble, points: 2, tone: "tone-violet" },
  { id: "assistant", icon: Sparkles, points: 3, tone: "tone-cyan" },
  { id: "money", icon: Wallet, points: 7, tone: "tone-lime" },
  { id: "documents", icon: FileText, points: 2, tone: "tone-orange" },
  { id: "insurance", icon: ShieldCheck, points: 1, tone: "tone-rose" },
  { id: "packing", icon: Luggage, points: 3, tone: "tone-amber" },
  { id: "todos", icon: ListChecks, points: 3, tone: "tone-fuchsia" },
];

const accountSections: Feature[] = [
  { id: "closet", icon: Hanger, points: 2, tone: "tone-violet" },
  { id: "documents", icon: IdCard, points: 2, tone: "tone-orange" },
  { id: "notifications", icon: Bell, points: 1, tone: "tone-sky" },
  { id: "app", icon: Smartphone, points: 2, tone: "tone-teal" },
  { id: "profile", icon: UserRound, points: 4, tone: "tone-emerald" },
];

function FeatureCard({
  title,
  body,
  points,
  icon: Icon,
  tone,
}: {
  title: string;
  body: string;
  points: string[];
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] transition-transform duration-300 hover:-translate-y-0.5">
      <div className="flex items-center gap-3">
        <span className={`${tone} grid size-10 shrink-0 place-items-center rounded-2xl`}>
          <Icon className="size-5 text-[var(--tone-icon)]" />
        </span>
        <h3 className="font-heading text-base font-semibold">{title}</h3>
      </div>
      <p className="text-sm text-muted-foreground">{body}</p>
      <ul className="grid gap-1.5 text-sm">
        {points.map((point) => (
          <li key={point} className="flex gap-2">
            <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--tone-icon,var(--primary))] opacity-60" />
            {point}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default async function HowItWorksPage() {
  const t = await getT("guide");
  const tNav = await getT("nav");
  const card = (group: "trip" | "account", feature: Feature) => {
    const base = `how.${group}.${feature.id}`;
    return (
      <FeatureCard
        key={feature.id}
        icon={feature.icon}
        tone={feature.tone}
        title={
          // The trip's first page is called Trip home in the menu.
          group === "trip" && feature.id === "overview" ? tNav("overview") : t.dynamic(`${base}.title`, undefined, feature.id)
        }
        body={t.dynamic(`${base}.body`, undefined, "")}
        points={Array.from({ length: feature.points }, (_, index) => t.dynamic(`${base}.p${index + 1}`, undefined, ""))}
      />
    );
  };

  return (
    <div className="grid gap-10">
      <header className="grid gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{t("how.heading")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("how.intro")}</p>
      </header>

      <section aria-labelledby="getting-started" className="grid gap-4">
        <h2 id="getting-started" className="font-heading text-xl font-semibold tracking-tight">
          {t("how.gettingStarted")}
        </h2>
        <ol className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.id}
                style={{ "--i": index } as React.CSSProperties}
                className="flex animate-fade-up flex-col gap-2 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05]"
              >
                <div className="flex items-center justify-between">
                  <span className={`${step.tone} grid size-11 place-items-center rounded-2xl`}>
                    <Icon className="size-5 text-[var(--tone-icon)]" />
                  </span>
                  <span className="font-heading text-4xl font-semibold text-foreground/10 tabular-nums">
                    {(index + 1).toLocaleString(t.locale)}
                  </span>
                </div>
                <h3 className="font-heading font-semibold">{t.dynamic(`how.steps.${step.id}.title`, undefined, step.id)}</h3>
                <p className="text-sm text-muted-foreground">{t.dynamic(`how.steps.${step.id}.body`, undefined, "")}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="inside-a-trip" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="inside-a-trip" className="font-heading text-xl font-semibold tracking-tight">
            {t("how.insideTrip")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("how.insideTripBody")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tripSections.map((feature) => card("trip", feature))}
        </div>
      </section>

      <section aria-labelledby="your-account" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="your-account" className="font-heading text-xl font-semibold tracking-tight">
            {t("how.yourAccount")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("how.yourAccountBody")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">{accountSections.map((feature) => card("account", feature))}</div>
      </section>

      <section className="tone-violet flex flex-col items-start gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-[var(--tone-icon)]" />
          <p className="text-sm">
            <span className="font-medium">{t("how.readingTitle")}</span>{" "}
            <span className="opacity-85">{t("how.readingBody")}</span>
          </p>
        </div>
        <Button nativeButton={false} variant="cta" className="w-full shrink-0 sm:w-auto" render={<Link href="/trips" />}>
          {t("how.goToTrips")}
        </Button>
      </section>
    </div>
  );
}
