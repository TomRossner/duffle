import Link from "next/link";
import { AlertTriangle, ExternalLink, Stamp } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { CountryFlag } from "@/components/country-flag";
import { getT } from "@/i18n/server";
import { countryName } from "@/lib/account-details";
import { formatDateText } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { bestEntry, type EntryRequirement } from "@/lib/visa";
import { cn } from "@/lib/utils";

const TONE: Record<EntryRequirement["kind"], string> = {
  home: "bg-card ring-1 ring-foreground/10",
  free: "tone-green",
  eta: "tone-sky",
  arrival: "tone-sky",
  evisa: "tone-amber",
  visa: "tone-rose",
  refused: "tone-rose",
};

/** Six months is the most common rule for how long a passport must stay valid after a trip. */
const SIX_MONTHS_MS = 183 * 86_400_000;

/** IATA's Travel Centre: the entry rules airlines check passengers against. */
const OFFICIAL_SOURCE = "https://www.iatatravelcentre.com/";

/**
 * What each country on the trip asks of each traveler's passport, from the bundled Passport Index data, with a
 * link to check the official rules and a warning when the viewer's own passport runs out too soon.
 */
export async function EntryRequirements({
  tripId,
  trip,
  viewerId,
}: {
  tripId: string;
  trip: { countries: string[]; endDate: Date };
  viewerId: string;
}) {
  if (trip.countries.length === 0) return null;
  const t = await getT("entry");
  const [members, passports] = await Promise.all([
    prisma.tripMember.findMany({
      where: { tripId, status: "ACCEPTED" },
      select: { user: { select: { id: true, name: true, imageKey: true, country: true, passportCountries: true } } },
    }),
    prisma.personalDocument.findMany({
      where: { userId: viewerId, kind: "PASSPORT", expiresOn: { not: null } },
      select: { title: true, expiresOn: true },
      orderBy: { expiresOn: "desc" },
    }),
  ]);
  const travelers = members
    .map(({ user }) => ({
      ...user,
      firstName: user.name.trim().split(/\s+/)[0] || user.name,
      // Without a passport on the profile, the home country is the best guess.
      passports: user.passportCountries.length > 0 ? user.passportCountries : user.country ? [user.country] : [],
      guessed: user.passportCountries.length === 0 && Boolean(user.country),
    }))
    .sort((a, b) => (a.id === viewerId ? -1 : b.id === viewerId ? 1 : a.name.localeCompare(b.name)));
  const viewer = travelers.find((traveler) => traveler.id === viewerId);

  // The passport the viewer will most likely travel on: the one that lasts longest.
  const latest = passports[0]?.expiresOn ?? null;
  const expiry =
    latest && latest.getTime() < trip.endDate.getTime()
      ? ("expired" as const)
      : latest && latest.getTime() < trip.endDate.getTime() + SIX_MONTHS_MS
        ? ("soon" as const)
        : null;

  const describe = (requirement: EntryRequirement) =>
    requirement.kind === "free" && requirement.days
      ? t("kinds.freeDays", { count: requirement.days })
      : t(`kinds.${requirement.kind}`);

  return (
    <section className="grid gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5">
      <div className="flex items-start gap-3">
        <span className="tone-violet grid size-10 shrink-0 place-items-center rounded-2xl">
          <Stamp className="size-5 text-[var(--tone-icon)]" aria-hidden />
        </span>
        <div className="grid gap-0.5">
          <h3 className="font-heading font-semibold">{t("title")}</h3>
          <p className="text-sm text-muted-foreground">{t("hint")}</p>
        </div>
      </div>

      {expiry && latest ? (
        <p className="tone-rose flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
          {t(expiry === "expired" ? "expiry.expired" : "expiry.soon", { date: formatDateText(latest, t.locale) })}
        </p>
      ) : null}

      <ul className="grid gap-2">
        {trip.countries.map((country) => (
          <li key={country} className="grid gap-2 rounded-2xl bg-surface p-3">
            <span className="flex items-center gap-2 font-medium">
              <CountryFlag code={country} />
              {countryName(country, t.locale)}
            </span>
            <ul className="flex flex-wrap gap-1.5">
              {travelers.map((traveler) => {
                const best = traveler.passports.length > 0 ? bestEntry(traveler.passports, country) : null;
                const requirement = best?.requirement ?? null;
                return (
                  <li
                    key={traveler.id}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full py-0.5 ps-0.5 pe-2.5 text-sm",
                      requirement ? TONE[requirement.kind] : "bg-card ring-1 ring-foreground/10",
                    )}
                  >
                    <Avatar name={traveler.name} userId={traveler.id} imageKey={traveler.imageKey} />
                    <bdi className="font-medium">{traveler.id === viewerId ? t("you") : traveler.firstName}</bdi>
                    <span>
                      {requirement
                        ? describe(requirement)
                        : traveler.passports.length === 0
                          ? t("noPassport")
                          : t("unknown")}
                    </span>
                    {best && traveler.passports.length > 1 && requirement?.kind !== "home" ? (
                      <span className="text-xs opacity-70">{t("withPassport", { country: countryName(best.passport, t.locale) })}</span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <a
          href={OFFICIAL_SOURCE}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
        >
          <ExternalLink className="size-3.5" aria-hidden />
          {t("official")}
        </a>
        {viewer && (viewer.passports.length === 0 || viewer.guessed) ? (
          <Link href="/profile#passports" className="font-medium text-primary underline-offset-4 hover:underline">
            {viewer.passports.length === 0 ? t("addPassport") : t("confirmPassport")}
          </Link>
        ) : null}
        <span>{t("disclaimer")}</span>
      </div>
    </section>
  );
}
