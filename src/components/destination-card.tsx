"use client";

import { SavedLabel, useSavedFlash } from "@/components/action-form";
import { Menu } from "@base-ui/react/menu";
import { CalendarDays, EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { focusPin, PIN_EVENT, type PinEventDetail } from "@/components/map-view";
import { cn } from "@/lib/utils";
import { DeleteDialog } from "@/components/delete-dialog";
import { Field } from "@/components/fields";
import { DateRangePicker } from "@/components/date-range-picker";
import { FormDialog, useCloseFormDialog } from "@/components/form-dialog";
import { PlaceSearch } from "@/components/place-search";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DirectionsButton } from "@/components/place-links";
import { updateDestination } from "@/lib/actions/destinations";
import { useT } from "@/i18n/client";
import type { PlaceResult } from "@/lib/places";
import { useKeptForm } from "@/lib/use-kept-form";

const menuItemClass =
  "menu-item";

type DestinationDetails = {
  id: string;
  name: string;
  address: string | null;
  placeId: string | null;
  lat: number;
  lng: number;
  startDate: string;
  endDate: string;
  notes: string | null;
};

function destinationPlace(destination: DestinationDetails) {
  return {
    name: destination.name,
    address: destination.address,
    placeId: destination.placeId,
    lat: destination.lat,
    lng: destination.lng,
  };
}

export function DestinationCard({
  tripId,
  index,
  destination,
  dates,
  dateHint,
  note,
  remove,
  children,
}: {
  tripId: string;
  index: number;
  destination: DestinationDetails;
  dates: string;
  dateHint: string;
  note: string | null;
  remove: () => Promise<{ error?: string } | void>;
  children: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // A click on this stop's pin scrolls its card into view and lights it up for a moment.
  useEffect(() => {
    let timer = 0;
    const onPin = (event: Event) => {
      const { id, source } = (event as CustomEvent<PinEventDetail>).detail;
      if (source !== "map") return;
      window.clearTimeout(timer);
      setActive(id === destination.id);
      if (id !== destination.id) return;
      ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      timer = window.setTimeout(() => setActive(false), 2200);
    };
    window.addEventListener(PIN_EVENT, onPin);
    return () => {
      window.removeEventListener(PIN_EVENT, onPin);
      window.clearTimeout(timer);
    };
  }, [destination.id]);

  const point = () => focusPin(destination.id, "list");
  const show = () => focusPin(destination.id, "list", true);

  return (
    <section
      ref={ref}
      data-destination={destination.id}
      onMouseEnter={point}
      onFocusCapture={show}
      onClick={show}
      style={{ "--i": index } as React.CSSProperties}
      className={cn(
        "stagger grid min-w-0 grid-cols-[minmax(0,1fr)] animate-fade-up scroll-mt-24 gap-4 rounded-3xl bg-card p-4 shadow-soft sm:p-5 ring-1 ring-foreground/[0.05] transition-shadow duration-300",
        active && "ring-2 ring-cta shadow-lift",
      )}
    >
      <header className="flex items-start gap-3">
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full font-heading text-sm font-semibold shadow-soft transition-colors",
            active ? "bg-cta text-cta-foreground" : "bg-primary text-primary-foreground",
          )}
          aria-hidden
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-lg leading-snug font-semibold tracking-tight break-words"><bdi>{destination.name}</bdi></h3>
          {destination.address && destination.address !== destination.name ? (
            <p className="truncate text-sm text-muted-foreground"><bdi>{destination.address}</bdi></p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <DirectionsButton places={[{ place: destinationPlace(destination) }]} />
          <DestinationMenu name={destination.name} onEdit={() => setEditing(true)} remove={remove} onError={setError} />
        </div>
      </header>
      {/* Below the header row, so it has the card's full width and stays on one line. */}
      <p className="-mt-2 ms-12 inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-secondary-foreground">
        <CalendarDays className="size-3.5" aria-hidden />
        {dates}
      </p>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {note ? <p className="text-sm text-pretty text-muted-foreground"><bdi>{note}</bdi></p> : null}
      {children}
      <EditDestination
        tripId={tripId}
        destination={destination}
        dateHint={dateHint}
        open={editing}
        onOpenChange={setEditing}
      />
    </section>
  );
}

/** Compact destination entry for the trip overview, with the same edit/remove actions as the map page. */
export function DestinationRow({
  tripId,
  destination,
  dates,
  dateHint,
  remove,
}: {
  tripId: string;
  destination: DestinationDetails;
  dates: string;
  dateHint: string;
  remove: () => Promise<{ error?: string } | void>;
}) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <li className="grid gap-1.5 rounded-2xl bg-surface px-3.5 py-2.5">
      <div className="flex items-center justify-between gap-2">
        {/* Name above dates: side by side they wrapped mid-date on phones. */}
        <div className="grid min-w-0 gap-0.5">
          <p className="font-medium break-words"><bdi>{destination.name}</bdi></p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="size-3.5 shrink-0" aria-hidden />
            <span className="[text-wrap:balance]">{dates}</span>
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-0.5">
          <DirectionsButton places={[{ place: destinationPlace(destination) }]} />
          <DestinationMenu name={destination.name} onEdit={() => setEditing(true)} remove={remove} onError={setError} />
        </span>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <EditDestination
        tripId={tripId}
        destination={destination}
        dateHint={dateHint}
        open={editing}
        onOpenChange={setEditing}
      />
    </li>
  );
}

function DestinationMenu({
  name,
  onEdit,
  remove,
  onError,
}: {
  name: string;
  onEdit: () => void;
  remove: () => Promise<{ error?: string } | void>;
  onError: (error: string | null) => void;
}) {
  const t = useT("map");
  const tCommon = useT("common");
  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState(false);

  return (
    <>
      <Menu.Root>
        <Menu.Trigger
          className={`${buttonVariants({ variant: "ghost", size: "icon-sm" })} shrink-0`}
          aria-label={tCommon("actionsFor", { name })}
        >
          <EllipsisVertical />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
            <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
              <Menu.Item className={menuItemClass} onClick={onEdit}>
                <Pencil className="size-3.5" />
                {tCommon("edit")}
              </Menu.Item>
              <Menu.Item
                className={`${menuItemClass} text-destructive`}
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
      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        message={t("card.confirmRemove", { name })}
        confirmLabel={tCommon("remove")}
        pending={removing}
        onConfirm={() => {
          setConfirming(false);
          setRemoving(true);
          onError(null);
          void remove().then((result) => {
            if (result && "error" in result && result.error) {
              onError(result.error);
              setRemoving(false);
            }
          });
        }}
      />
    </>
  );
}

function EditDestination({
  tripId,
  destination,
  dateHint,
  open,
  onOpenChange,
}: {
  tripId: string;
  destination: DestinationDetails;
  dateHint: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useT("map");
  return (
    <FormDialog title={t("card.editTitle", { name: destination.name })} open={open} onOpenChange={onOpenChange}>
      <EditDestinationForm tripId={tripId} destination={destination} dateHint={dateHint} />
    </FormDialog>
  );
}

function EditDestinationForm({
  tripId,
  destination,
  dateHint,
}: {
  tripId: string;
  destination: DestinationDetails;
  dateHint: string;
}) {
  const t = useT("map");
  const tCommon = useT("common");
  const closeDialog = useCloseFormDialog();
  const [place, setPlace] = useState<PlaceResult | null>(null);
  const [state, formAction, pending] = useActionState(updateDestination.bind(null, tripId, destination.id), null);
  const [keptRef, keptSubmit] = useKeptForm(formAction, state);
  const savedText = useSavedFlash(state, tCommon("saved"));
  const address = place ? place.address : (destination.address ?? "");
  const placeLabel = place?.name ?? destination.name;
  const placeDetail = place?.address || destination.address;

  useEffect(() => {
    if (state?.ok) closeDialog?.();
  }, [state, closeDialog]);

  return (
    <form ref={keptRef} action={formAction} onSubmit={keptSubmit} className="grid gap-3">
      <div className="grid gap-1.5">
        <span className="text-sm leading-none font-medium">{t("form.place")}</span>
        <PlaceSearch onPick={setPlace} />
      </div>
      <p className="text-sm text-muted-foreground">
        {placeLabel}
        {placeDetail && placeDetail !== placeLabel ? ` · ${placeDetail}` : ""}
      </p>
      <input type="hidden" name="lat" value={String(place?.lat ?? destination.lat)} />
      <input type="hidden" name="lng" value={String(place?.lng ?? destination.lng)} />
      <input type="hidden" name="address" value={address} />
      <input type="hidden" name="placeId" value={place?.placeId ?? destination.placeId ?? ""} />
      <Field label={t("form.name")}>
        <Input name="name" key={place?.placeId ?? destination.id} defaultValue={place?.name ?? destination.name} required />
      </Field>
      <DateRangePicker startName="startDate" endName="endDate" defaultStart={destination.startDate} defaultEnd={destination.endDate} required />
      <p className="text-xs text-muted-foreground">{dateHint}</p>
      <Field label={t("form.note")}>
        <Textarea name="notes" rows={2} defaultValue={destination.notes ?? ""} placeholder={t("form.optional")} />
      </Field>
      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? tCommon("saving") : savedText ? <SavedLabel text={savedText} /> : tCommon("save")}
      </Button>
    </form>
  );
}
