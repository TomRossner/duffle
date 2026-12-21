"use client";

import { Menu } from "@base-ui/react/menu";
import { useState } from "react";
import { BookingStatus } from "@/components/booking-status";
import type { BookingIdea } from "@/lib/booking";
import { BedDouble, CalendarX2, Clock, EllipsisVertical, MapPin, Moon, Pencil, Plus, Receipt, StickyNote, Ticket, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { CopyButton } from "@/components/copy-button";
import { DeleteDialog } from "@/components/delete-dialog";
import { FormDialog } from "@/components/form-dialog";
import { CostFields, Field, Select } from "@/components/fields";
import { DirectionsButton } from "@/components/place-links";
import { StayDatesFields, StayEditor, type StayDraft } from "@/components/plan-form";
import { StayLinkChips, StayLinksField } from "@/components/stay-links";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createStay } from "@/lib/actions/schedule";
import { INTL_LOCALES, type Locale } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/client";
import type { Translator } from "@/i18n/translate";
import { isolateName } from "@/lib/bidi";
import { cn } from "@/lib/utils";

const menuItemClass =
  "menu-item";

/** "2026-11-14T15:00" (local wall-clock time) as its parts, read in UTC like the rest of the app. */
function parts(value: string, locale: Locale, withYear = false) {
  const date = new Date(`${value}:00Z`);
  const intl = INTL_LOCALES[locale];
  return {
    weekday: date.toLocaleDateString(intl, { weekday: "short", timeZone: "UTC" }),
    date: date.toLocaleDateString(intl, {
      month: "short",
      day: "numeric",
      ...(withYear ? { year: "numeric" } : {}),
      timeZone: "UTC",
    }),
    time: value.slice(11, 16),
  };
}

function nightsBetween(checkIn: string, checkOut: string) {
  const from = Date.parse(`${checkIn.slice(0, 10)}T00:00:00Z`);
  const to = Date.parse(`${checkOut.slice(0, 10)}T00:00:00Z`);
  return Math.max(0, Math.round((to - from) / 86_400_000));
}

function nightsLabel(nights: number, t: Translator<"schedule">, tCommon: Translator<"common">) {
  return nights === 0 ? t("details.sameDay") : tCommon("nights", { count: nights });
}

function Moment({
  label,
  value,
  align,
  withYear,
}: {
  label: string;
  value: string;
  align: "start" | "end";
  withYear?: boolean;
}) {
  const { weekday, date, time } = parts(value, useLocale(), withYear);
  return (
    <div className={cn("grid min-w-0 gap-0.5", align === "end" && "justify-items-end text-end")}>
      <span className="text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">{label}</span>
      <span className="font-heading text-base font-semibold">
        {weekday}, {date}
      </span>
      <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
        <Clock className="size-3" />
        {time}
      </span>
    </div>
  );
}

export type StayStatus = "upcoming" | "current" | "past";

export function StayCard({
  tripId,
  stay,
  details,
  destinations,
  remove,
}: {
  tripId: string;
  stay: StayDraft;
  details: {
    lat: number | null;
    lng: number | null;
    /** The linked expense, formatted ("€640.00"). */
    cost: string | null;
    status: StayStatus;
    /** For a stay you're in now: which night tonight is, or that today is check-out day. */
    night?: { current: number; total: number } | "checkout";
    /** Some of the stay's nights fall outside the trip's dates, e.g. after the trip moved without it. */
    outsideTrip?: boolean;
    /** Set while the stay is only an idea from the planner or a copied trip. */
    idea?: BookingIdea;
  };
  destinations: { id: string; name: string }[];
  remove: () => Promise<{ error?: string } | void>;
}) {
  const t = useT("schedule");
  const tCommon = useT("common");
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  const destination = destinations.find((option) => option.id === stay.destinationId)?.name;

  return (
    <article
      className={cn(
        "stagger grid animate-fade-up overflow-hidden rounded-3xl bg-card shadow-soft ring-1 ring-foreground/[0.05]",
        details.status === "current" && "ring-2 ring-primary/45",
      )}
    >
      {/* A tinted header, so each stay reads as its own place at a glance. */}
      <header className="tone-violet flex items-start gap-3 p-4 sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-card/70 shadow-sm [&_svg]:text-[var(--tone-icon)]">
          <BedDouble className="size-5" aria-hidden />
        </span>
        <div className="grid min-w-0 flex-1 gap-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="min-w-0 font-heading text-lg leading-tight font-semibold tracking-tight break-words"><bdi>{stay.name}</bdi></h3>
            {details.status === "current" ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                {t("stays.stayingNow")}
              </span>
            ) : details.status === "past" ? (
              <span className="rounded-full bg-card/70 px-2 py-0.5 text-xs font-medium">{t("stays.past")}</span>
            ) : null}
          </div>
          {stay.address || destination ? (
            <p className="flex min-w-0 items-start gap-1.5 text-sm opacity-80">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span className="min-w-0 break-words">
                <bdi>{stay.address}</bdi>
                {stay.address && destination ? " · " : ""}
                {destination ? <span className="font-semibold">{destination}</span> : null}
              </span>
            </p>
          ) : null}
          {details.idea ? (
            <BookingStatus tripId={tripId} kind="stay" id={stay.id} name={stay.name} idea={details.idea} className="mt-1" />
          ) : null}
        </div>
        <div className="-me-1 flex shrink-0 items-center gap-0.5">
          <DirectionsButton
            places={[{ place: { name: stay.name, address: stay.address, lat: details.lat, lng: details.lng } }]}
          />
          <Menu.Root>
            <Menu.Trigger
              className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "shrink-0")}
              aria-label={tCommon("actionsFor", { name: stay.name })}
            >
              <EllipsisVertical />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
                <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
                  <Menu.Item className={menuItemClass} onClick={() => setEditing(true)}>
                    <Pencil className="size-3.5" />
                    {tCommon("edit")}
                  </Menu.Item>
                  <Menu.Item
                    className={cn(menuItemClass, "text-destructive")}
                    disabled={removing}
                    onClick={() => setConfirming(true)}
                  >
                    <Trash2 className="size-3.5" />
                    {removing ? tCommon("removing") : tCommon("remove")}
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </div>
      </header>

      <div className="grid gap-4 p-4 sm:p-5">
        <div className="grid gap-3 rounded-2xl bg-surface p-3.5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
            <Moment label={t("page.checkIn")} value={stay.checkIn} align="start" withYear={details.outsideTrip} />
            <div className="flex w-16 flex-col items-center gap-1 sm:w-24">
              <div className="flex w-full items-center gap-1 text-muted-foreground" aria-hidden>
                <span className="h-px flex-1 border-t border-dashed border-current" />
                <Moon className="size-3.5 shrink-0 text-violet-500 dark:text-violet-300" />
                <span className="h-px flex-1 border-t border-dashed border-current" />
              </div>
              <span className="text-xs font-medium whitespace-nowrap">{nightsLabel(nights, t, tCommon)}</span>
            </div>
            <Moment label={t("page.checkOut")} value={stay.checkOut} align="end" withYear={details.outsideTrip} />
          </div>
          {/* Dates that miss the trip would otherwise look fine here, since the card leaves out the year. */}
          {details.outsideTrip ? (
            <p className="tone-amber flex items-start gap-2 rounded-xl px-3 py-2 text-xs font-medium">
              <CalendarX2 className="mt-0.5 size-3.5 shrink-0 text-[var(--tone-icon)]" aria-hidden />
              {t("stays.outsideTrip")}
            </p>
          ) : null}
          {/* While you're staying: how far through the stay tonight is. */}
          {details.night ? (
            <div className="grid gap-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width:
                      details.night === "checkout"
                        ? "100%"
                        : String((details.night.current / Math.max(details.night.total, 1)) * 100) + "%",
                  }}
                />
              </div>
              <p className="text-xs font-semibold text-primary">
                {details.night === "checkout"
                  ? t("staysPage.checkoutToday")
                  : t("staysPage.night", { current: details.night.current, total: details.night.total })}
              </p>
            </div>
          ) : null}
        </div>

        {stay.confirmation || details.cost ? (
          <dl className="flex flex-wrap gap-2 text-sm">
            {stay.confirmation ? (
              <div className="flex items-center gap-2 rounded-full bg-secondary py-1 ps-3 pe-1 text-secondary-foreground">
                <Ticket className="size-3.5 shrink-0" aria-hidden />
                <dt className="sr-only">{t("details.confirmation")}</dt>
                <dd className="flex items-center gap-0.5">
                  <span className="font-mono font-medium tracking-wider">{stay.confirmation}</span>
                  <CopyButton value={stay.confirmation} label={t("details.copyConfirmation")} />
                </dd>
              </div>
            ) : null}
            {details.cost ? (
              <div className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-secondary-foreground">
                <Receipt className="size-3.5 shrink-0" aria-hidden />
                <dt className="sr-only">{t("details.cost")}</dt>
                <dd className="font-medium">{details.cost}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        <StayLinkChips links={stay.links} />

        {stay.notes ? (
          <p className="flex items-start gap-2 rounded-2xl border border-dashed px-3.5 py-2.5 text-sm text-muted-foreground">
            <StickyNote className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span className="whitespace-pre-wrap"><bdi>{stay.notes}</bdi></span>
          </p>
        ) : null}

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>

      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        message={tCommon("confirmRemove", { name: stay.name })}
        confirmLabel={tCommon("remove")}
        pending={removing}
        onConfirm={() => {
          setConfirming(false);
          setRemoving(true);
          setError(null);
          void remove().then((result) => {
            if (result && "error" in result && result.error) {
              setError(result.error);
              setRemoving(false);
            }
          });
        }}
      />
      <FormDialog title={t("board.editTitle", { name: stay.name })} icon={<BedDouble />} open={editing} onOpenChange={setEditing} wide>
        <StayEditor tripId={tripId} stay={stay} destinations={destinations} />
      </FormDialog>
    </article>
  );
}

export function StayFormToggle({
  tripId,
  destinations,
  currency,
}: {
  tripId: string;
  destinations: { id: string; name: string }[];
  currency: string;
}) {
  const t = useT("schedule");
  return (
    <FormDialog
      title={t("stays.addTitle")}
      description={t("stays.addDescription")}
      icon={<BedDouble />}
      triggerIcon={<Plus />}
      triggerVariant="cta"
      triggerClassName="w-full sm:w-fit"
      wide
    >
        <ActionForm action={createStay.bind(null, tripId)} submitLabel={t("form.addStay")}>
          <Field label={t("form.name")}>
            <Input name="name" required />
          </Field>
          <Field label={t("form.address")}>
            <Input name="address" />
          </Field>
          <Field label={t("form.destination")}>
            <Select name="destinationId" defaultValue="">
              <option value="">{t("form.none")}</option>
              {destinations.map((destination) => (
                <option key={destination.id} value={destination.id}>
                  {isolateName(destination.name)}
                </option>
              ))}
            </Select>
          </Field>
          <StayDatesFields checkInLabel={t("page.checkIn")} checkOutLabel={t("page.checkOut")} />
          <Field label={t("form.confirmation")}>
            <Input name="confirmation" />
          </Field>
          <StayLinksField />
          <Field label={t("form.notes")}>
            <Textarea name="notes" rows={2} />
          </Field>
          <CostFields currency={currency} />
        </ActionForm>
    </FormDialog>
  );
}
