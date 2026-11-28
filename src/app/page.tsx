import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CloudSun,
  FileText,
  Luggage,
  MapPinned,
  Plane,
  Sun,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { IconTile } from "@/components/icon-tile";
import { LanguagePicker } from "@/components/language-picker";
import { ProgressRing } from "@/components/progress-ring";
import { SeasonArt } from "@/components/season-art";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { seasonToday } from "@/lib/season";
import { currentUser } from "@/lib/trip-access";

const features = [
  { icon: CalendarDays, id: "schedule", tone: "tone-indigo" },
  { icon: MapPinned, id: "map", tone: "tone-teal" },
  { icon: CloudSun, id: "weather", tone: "tone-sky" },
  { icon: Luggage, id: "packing", tone: "tone-amber" },
  { icon: Wallet, id: "expenses", tone: "tone-lime" },
  { icon: FileText, id: "documents", tone: "tone-orange" },
] as const;

const steps = [
  { icon: Plane, id: "step1" },
  { icon: Users, id: "step2" },
  { icon: Sun, id: "step3" },
] as const;

export default async function HomePage() {
  const user = await currentUser();
  if (user) redirect("/trips");
  const t = await getT("guide");
  const season = seasonToday();

  return (
    <div data-season={season} className="atmo-wash flex min-h-dvh w-full flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
        <Wordmark />
        <div className="ms-auto flex items-center gap-2">
          <LanguagePicker compact />
          <Button nativeButton={false} variant="ghost" className="hidden sm:inline-flex" render={<Link href="/login" />}>
            {t("landing.signIn")}
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="atmo-hero relative isolate overflow-hidden rounded-[2rem] px-6 pt-10 pb-0 shadow-soft ring-1 ring-foreground/[0.04] sm:px-12 sm:pt-16 lg:grid lg:min-h-[34rem] lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-8 lg:pb-16">
            <SeasonArt season={season} className="absolute inset-x-0 bottom-0 -z-10 h-56 w-full sm:h-72 lg:h-80" />
            <div className="relative grid animate-fade-up gap-5 text-center lg:text-start">
              <p className="mx-auto inline-flex w-fit items-center gap-2 rounded-full bg-card/70 px-3 py-1 text-sm font-medium text-foreground/80 shadow-[0_1px_2px_var(--shadow-color-1)] backdrop-blur lg:mx-0">
                <span className="size-1.5 rounded-full bg-cta" aria-hidden />
                {t("landing.eyebrow")}
              </p>
              <h1 className="font-heading text-4xl leading-[1.05] font-semibold tracking-tight text-balance text-foreground sm:text-6xl">
                {t("landing.heading")}
              </h1>
              <p className="mx-auto max-w-xl text-lg text-pretty text-foreground/70 lg:mx-0">{t("landing.intro")}</p>
              <div className="mt-2 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <Button nativeButton={false} size="lg" variant="cta" className="group" render={<Link href="/register" />}>
                  {t("landing.register")}
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                </Button>
                <Button nativeButton={false} size="lg" variant="outline" className="glass border-transparent" render={<Link href="/login" />}>
                  {t("landing.signIn")}
                </Button>
              </div>
            </div>
            <TripPreview t={t} />
          </div>
        </section>

        {/* Features */}
        <section aria-labelledby="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="features" className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {t("landing.featuresTitle")}
            </h2>
            <p className="mt-3 text-lg text-pretty text-muted-foreground">{t("landing.featuresIntro")}</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, id, tone }, index) => (
              <div
                key={id}
                style={{ "--i": index } as React.CSSProperties}
                className="lift stagger grid animate-fade-up gap-3 rounded-3xl bg-card p-6 shadow-soft ring-1 ring-foreground/[0.05]"
              >
                <IconTile tone={tone} size="lg">
                  <Icon />
                </IconTile>
                <h3 className="font-heading text-lg font-semibold">{t(`landing.${id}.title`)}</h3>
                <p className="text-pretty text-muted-foreground">{t(`landing.${id}.body`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
          <h2 className="text-center font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{t("landing.stepsTitle")}</h2>
          <ol className="relative mt-10 grid gap-6 sm:grid-cols-3">
            <div className="absolute inset-x-[16%] top-7 hidden h-px border-t-2 border-dashed border-primary/25 sm:block" aria-hidden />
            {steps.map(({ icon: Icon, id }, index) => (
              <li key={id} className="relative grid justify-items-center gap-3 text-center">
                <span className="relative grid size-14 place-items-center rounded-full bg-card text-primary shadow-soft ring-1 ring-foreground/[0.05]">
                  <Icon className="size-6" aria-hidden />
                  <span className="absolute -top-1 -end-1 grid size-6 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                </span>
                <h3 className="font-heading text-lg font-semibold">{t(`landing.${id}.title`)}</h3>
                <p className="max-w-64 text-pretty text-muted-foreground">{t(`landing.${id}.body`)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Closing */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-center text-primary-foreground sm:py-16">
            <div
              className="absolute inset-0 -z-10 opacity-40 [background:radial-gradient(40rem_16rem_at_80%_0%,var(--cta),transparent_60%),radial-gradient(30rem_14rem_at_10%_100%,oklch(0.8_0.12_200),transparent_60%)]"
              aria-hidden
            />
            <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{t("landing.closingTitle")}</h2>
            <p className="mt-2 text-lg opacity-85">{t("landing.closingBody")}</p>
            <Button nativeButton={false} size="lg" variant="cta" className="mt-6" render={<Link href="/register" />}>
              {t("landing.register")}
              <ArrowRight className="rtl:-scale-x-100" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <Wordmark className="opacity-80" />
        <p>{t("landing.footer")}</p>
      </footer>
    </div>
  );
}

/** A peek at a trip: floating cards for today's plan, the weather, a shared cost and packing. */
function TripPreview({ t }: { t: Awaited<ReturnType<typeof getT<"guide">>> }) {
  return (
    <div className="relative mx-auto mt-10 mb-8 grid w-full max-w-sm gap-3 sm:mb-12 lg:mt-0 lg:mb-0" aria-hidden>
      <div className="animate-float rounded-3xl bg-card/90 p-4 shadow-lift ring-1 ring-foreground/[0.05] backdrop-blur [animation-delay:-2s]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-heading font-semibold">{t("landing.preview.trip")}</p>
            <p className="text-sm text-muted-foreground">{t("landing.preview.dates")}</p>
          </div>
          <span className="rounded-full bg-cta px-2.5 py-1 text-xs font-semibold text-cta-foreground">{t("landing.preview.day")}</span>
        </div>
        <div className="mt-3 grid gap-2">
          {[
            { icon: Plane, tone: "tone-teal", text: t("landing.preview.plan1"), time: "10:30" },
            { icon: Utensils, tone: "tone-rose", text: t("landing.preview.plan2"), time: "20:00" },
          ].map(({ icon: Icon, tone, text, time }) => (
            <div key={time} className="flex items-center gap-3 rounded-2xl bg-surface p-2.5">
              <IconTile tone={tone} size="sm">
                <Icon />
              </IconTile>
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{text}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{time}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="animate-float rounded-3xl bg-card/90 p-4 shadow-lift ring-1 ring-foreground/[0.05] backdrop-blur [animation-delay:-4s]">
          <Sun className="size-7 text-amber-500" />
          <p className="mt-2 text-sm font-semibold">{t("landing.preview.weather")}</p>
        </div>
        <div className="animate-float flex items-center gap-3 rounded-3xl bg-card/90 p-4 shadow-lift ring-1 ring-foreground/[0.05] backdrop-blur [animation-delay:-1s]">
          <ProgressRing value={0.8} size={40} />
          <p className="text-sm font-semibold">{t("landing.preview.packed")}</p>
        </div>
      </div>
      <div className="animate-float flex items-center gap-3 rounded-3xl bg-card/90 p-4 shadow-lift ring-1 ring-foreground/[0.05] backdrop-blur [animation-delay:-5s]">
        <IconTile tone="tone-lime">
          <Wallet />
        </IconTile>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{t("landing.preview.split")}</p>
          <p className="text-sm text-muted-foreground">{t("landing.preview.splitAmount")}</p>
        </div>
      </div>
    </div>
  );
}
