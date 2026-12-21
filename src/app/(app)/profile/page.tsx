import Link from "next/link";
import { Cake, ChevronRight, CircleHelp, Globe, Home, Phone, UserRound, type LucideIcon } from "lucide-react";
import { AccountMenu } from "@/components/account-menu";
import { InstallApp } from "@/components/install-app";
import { PaymentLinksForm } from "@/components/payment-links";
import { PassportsForm } from "@/components/passports-form";
import { CalendarFeed } from "@/components/calendar-feed";
import { LanguagePicker } from "@/components/language-picker";
import { ThemePicker } from "@/components/theme-picker";
import { cookies } from "next/headers";
import { isTheme, THEME_COOKIE } from "@/lib/theme";
import { Avatar } from "@/components/avatar";
import { CountryFlag, FlagStack } from "@/components/country-flag";
import { PendingInvites } from "@/components/pending-invites";
import { ProfileEditor } from "@/components/profile-editor";
import { SignOutButton } from "@/components/sign-out-button";
import { PageHeader } from "@/components/page-header";
import { SeasonArt } from "@/components/season-art";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getT } from "@/i18n/server";
import { countryList, countryName, formatPhone } from "@/lib/account-details";
import { formatDate, formatDateRange, formatDateText, formatMonthYear } from "@/lib/dates";
import { readBit } from "@/lib/payment-links";
import { prisma } from "@/lib/prisma";
import { tripSeason } from "@/lib/season";
import { requireUser } from "@/lib/trip-access";
import { notFound } from "next/navigation";

function Detail({
  icon: Icon,
  label,
  value,
  empty,
  className,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value?: string | null;
  empty: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl bg-surface p-3 ${className ?? ""}`}>
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-card text-muted-foreground shadow-sm">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="grid min-w-0 gap-0.5">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {children ?? <p className={value ? "text-sm font-medium break-words" : "text-sm text-muted-foreground"}>{value ?? empty}</p>}
      </div>
    </div>
  );
}

export default async function ProfilePage() {
  const sessionUser = await requireUser();
  const t = await getT("profile");
  const tAccount = await getT("account");
  const tCommon = await getT("common");
  const { locale } = t;
  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      id: true,
      name: true,
      email: true,
      imageKey: true,
      passwordHash: true,
      gender: true,
      birthDate: true,
      phone: true,
      country: true,
      address: true,
      city: true,
      postalCode: true,
      calendarToken: true,
      passportCountries: true,
      paypalMe: true,
      bit: true,
      paybox: true,
      hiddenPaymentOptions: true,
      createdAt: true,
      memberships: {
        where: { status: "ACCEPTED" },
        include: {
          trip: {
            select: {
              id: true,
              name: true,
              startDate: true,
              endDate: true,
              countries: true,
              banner: true,
              destinations: { select: { lat: true } },
            },
          },
        },
        orderBy: { trip: { startDate: "asc" } },
      },
    },
  });
  if (!user) notFound();
  // Bit and PayBox take an Israeli mobile number: offer the profile's when it is one.
  const asMobile = user.phone ? readBit(user.phone) : null;
  const profileMobile = asMobile && asMobile !== "invalid" && !asMobile.startsWith("https://") ? asMobile : null;

  const joined = formatMonthYear(user.createdAt, locale);
  const notSet = t("notSet");
  const savedTheme = (await cookies()).get(THEME_COOKIE)?.value;
  const tCalendar = await getT("calendar");
  const tPayments = await getT("payments");
  const tEntry = await getT("entry");
  const calendarUrl = user.calendarToken
    ? `${(process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "")}/api/calendar/${user.calendarToken}.ics`
    : null;

  return (
    <div className="grid gap-6">
      <PageHeader title={t("title")} description={t("intro")} />

      <Card className="pt-0">
        {/* A banner in the app's own pine-to-sky colours; seasons belong to trips, not the account. */}
        <div className="h-20 bg-linear-to-br from-primary/30 via-emerald-200/50 to-sky-300/50 sm:h-24 dark:from-primary/40 dark:via-teal-900/60 dark:to-sky-900/60" aria-hidden />
        <CardContent className="grid gap-5">
          {/* On phones the avatar and buttons share the top row, and the name and email get the full width below. */}
          <div className="flex flex-wrap items-start justify-between gap-4 sm:flex-nowrap">
            <Avatar
              name={user.name}
              userId={user.id}
              imageKey={user.imageKey}
              size="lg"
              className="-mt-14 ring-4 ring-card sm:-mt-16 sm:size-24 sm:text-3xl"
            />
            <div className="order-last grid min-w-0 basis-full gap-1 text-start sm:order-none sm:flex-1 sm:basis-auto">
              <p className="font-heading text-2xl font-semibold tracking-tight break-words"><bdi>{user.name}</bdi></p>
              <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
                <span dir="ltr">{user.email}</span>
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{user.passwordHash ? t("signInPassword") : t("signInGoogle")}</Badge>
                <span className="text-xs text-muted-foreground">{t("joined", { date: joined })}</span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <ProfileEditor
                defaults={{
                  name: user.name,
                  gender: user.gender,
                  birthDate: user.birthDate ? formatDate(user.birthDate) : "",
                  phone: user.phone,
                  country: user.country,
                  address: user.address,
                  city: user.city,
                  postalCode: user.postalCode,
                }}
              />
              <AccountMenu hasPassword={Boolean(user.passwordHash)} />
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Detail
              icon={UserRound}
              label={t("gender")}
              empty={notSet}
              value={user.gender ? t.dynamic(`genders.${user.gender}`) : null}
            />
            <Detail
              icon={Cake}
              label={t("birthDate")}
              empty={notSet}
              value={user.birthDate ? formatDateText(user.birthDate, locale) : null}
            />
            <Detail icon={Phone} label={t("phone")} empty={notSet}>
              <p
                dir="ltr"
                className={user.phone ? "text-start text-sm font-medium" : "text-start text-sm text-muted-foreground"}
              >
                {formatPhone(user.phone, user.country) ?? notSet}
              </p>
            </Detail>
            <Detail icon={Globe} label={t("country")} empty={notSet}>
              {user.country ? (
                <p className="flex items-center gap-2 text-sm font-medium">
                  <CountryFlag code={user.country} />
                  {countryName(user.country, locale)}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">{notSet}</p>
              )}
            </Detail>
            <Detail
              icon={Home}
              empty={notSet}
              label={t("address")}
              value={[user.address, [user.city, user.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null}
              className="sm:col-span-2"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("language")}</CardTitle>
          <CardDescription>{tAccount("languageHint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <LanguagePicker className="sm:max-w-xs" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("appearance.title")}</CardTitle>
          <CardDescription>{t("appearance.hint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemePicker initial={isTheme(savedTheme) ? savedTheme : "system"} />
        </CardContent>
      </Card>

      <Card id="passports" className="scroll-mt-24">
        <CardHeader>
          <CardTitle>{tEntry("passports.title")}</CardTitle>
          <CardDescription>{tEntry("passports.hint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <PassportsForm defaultValue={user.passportCountries.length > 0 ? user.passportCountries : user.country ? [user.country] : []} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{tPayments("profile.title")}</CardTitle>
          <CardDescription>{tPayments("profile.hint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <PaymentLinksForm
            defaults={{ paypalMe: user.paypalMe, bit: user.bit, paybox: user.paybox }}
            hidden={user.hiddenPaymentOptions}
            profilePhone={profileMobile}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{tCalendar("profile.title")}</CardTitle>
          <CardDescription>{tCalendar("profile.hint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <CalendarFeed url={calendarUrl} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("install.title")}</CardTitle>
          <CardDescription>{t("install.hint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <InstallApp />
        </CardContent>
      </Card>

      <PendingInvites userId={user.id} />

      <Card>
        <CardHeader>
          <CardTitle>{t("trips")}</CardTitle>
          <CardDescription>{t("tripsHint")}</CardDescription>
        </CardHeader>
        <CardContent>
          {user.memberships.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t("noTrips")}{" "}
              <Link href="/trips" className="text-foreground underline">
                {t("goToTrips")}
              </Link>
            </p>
          ) : (
            <ul className="grid gap-2">
              {user.memberships.map((membership) => {
                const countries = membership.trip.countries;
                const season = tripSeason(membership.trip);
                return (
                  <li key={membership.id}>
                    <Link
                      href={`/trips/${membership.trip.id}`}
                      className="group relative isolate flex items-center gap-3 overflow-hidden rounded-2xl bg-surface px-3.5 py-3 transition-colors hover:bg-secondary"
                    >
                      {/* The trip's season scene on the end side, fading out towards the text. */}
                      <span
                        data-season={season}
                        aria-hidden
                        className="atmo-hero pointer-events-none absolute inset-y-0 end-0 -z-10 w-3/5 [mask-image:linear-gradient(to_left,black_25%,transparent)] sm:w-2/5 rtl:[mask-image:linear-gradient(to_right,black_25%,transparent)]"
                      >
                        <SeasonArt
                          season={season}
                          animated={false}
                          sun={false}
                          className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </span>
                      {/* Everything to read sits on the start side, clear of the scene. */}
                      <span className="grid min-w-0 flex-1 justify-items-start gap-1">
                        <span className="font-heading font-semibold break-words"><bdi>{membership.trip.name}</bdi></span>
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          {countries.length > 0 ? (
                            <FlagStack codes={countries} label={countryList(countries, locale)} size="sm" />
                          ) : null}
                          <span className="whitespace-nowrap text-sm text-muted-foreground">
                            {formatDateRange(membership.trip.startDate, membership.trip.endDate, locale)}
                          </span>
                          <Badge variant="secondary">{membership.role === "ADMIN" ? t("admin") : t("traveler")}</Badge>
                        </span>
                      </span>
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-card/85 text-muted-foreground shadow-soft transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                        <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-2 sm:flex sm:items-center">
        <Button
          nativeButton={false}
          variant="outline"
          className="h-11 w-full gap-2 px-4 text-base sm:h-9 sm:w-auto sm:text-sm"
          render={<Link href="/how-it-works" />}
        >
          <CircleHelp />
          {t("howPackstorkWorks")}
        </Button>
        <SignOutButton label={tCommon("logOut")} className="h-11 w-full px-4 text-base sm:h-9 sm:w-auto sm:text-sm" />
      </div>
    </div>
  );
}
