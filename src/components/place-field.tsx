"use client";

import { LoaderCircle, MapPin, Search, X } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { searchPlacesAction } from "@/lib/actions/destinations";
import { useT } from "@/i18n/client";
import type { PlaceResult } from "@/lib/places";

export type PlaceValue = {
  name: string;
  placeId: string;
  lat: number | null;
  lng: number | null;
};

export const EMPTY_PLACE: PlaceValue = { name: "", placeId: "", lat: null, lng: null };

/**
 * A place typed by hand or found with Google place search. Picking a result keeps its exact point; typing
 * afterwards drops it, and the server then looks the text up on save.
 *
 * Posts `{prefix}Name`, `{prefix}PlaceId`, `{prefix}Lat` and `{prefix}Lng`.
 */
export function PlaceField({
  label,
  prefix,
  defaultValue = EMPTY_PLACE,
  placeholder,
}: {
  label: string;
  prefix: string;
  defaultValue?: PlaceValue;
  placeholder?: string;
}) {
  const t = useT("schedule");
  const [place, setPlace] = useState<PlaceValue>(defaultValue);
  // The address of the result picked in this form, shown under the input.
  const [address, setAddress] = useState("");
  const [results, setResults] = useState<PlaceResult[] | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const id = useId();
  const pinned = place.lat != null && place.lng != null;

  function search() {
    const query = place.name.trim();
    if (!query || pending) return;
    setError("");
    startTransition(async () => {
      const response = await searchPlacesAction(query);
      setError("error" in response && typeof response.error === "string" ? response.error : "");
      setResults(response.results);
    });
  }

  function pick(result: PlaceResult) {
    setPlace({ name: result.name, placeId: result.placeId, lat: result.lat, lng: result.lng });
    setAddress(result.address === result.name ? "" : result.address);
    setResults(null);
  }

  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm leading-none font-medium">
        {label}
      </label>
      <div className="grid gap-1.5">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <MapPin
              className={`pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 sm:start-2.5 ${pinned ? "text-primary" : "text-muted-foreground"}`}
            />
            <Input
              id={id}
              name={`${prefix}Name`}
              value={place.name}
              placeholder={placeholder}
              maxLength={200}
              autoComplete="off"
              className="ps-9 sm:ps-8"
              onChange={(event) => {
                setPlace({ name: event.target.value, placeId: "", lat: null, lng: null });
                setAddress("");
              }}
              onKeyDown={(event) => {
                // Enter searches instead of submitting the plan half-filled.
                if (event.key === "Enter") {
                  event.preventDefault();
                  search();
                }
              }}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="shrink-0"
            disabled={pending || !place.name.trim()}
            onClick={search}
            aria-label={t("form.searchPlace")}
          >
            {pending ? <LoaderCircle className="animate-spin" /> : <Search />}
            <span className="max-sm:sr-only">{t("form.search")}</span>
          </Button>
        </div>
        {pinned ? (
          <p className="truncate text-xs text-muted-foreground">{address || t("form.placePinned")}</p>
        ) : null}
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        {results ? (
          <div className="grid gap-0.5 rounded-lg border border-border bg-background p-1">
            <div className="flex items-center justify-between gap-2 ps-2">
              <p className="text-xs text-muted-foreground">
                {results.length > 0 ? t("form.choosePlace") : t("form.noPlaces")}
              </p>
              <Button type="button" variant="ghost" size="icon-xs" aria-label={t("form.closeResults")} onClick={() => setResults(null)}>
                <X />
              </Button>
            </div>
            {results.map((result) => (
              <button
                key={result.placeId || `${result.lat},${result.lng}`}
                type="button"
                className="w-full rounded-md px-2 py-2 text-start text-base hover:bg-muted sm:py-1.5 sm:text-sm"
                onClick={() => pick(result)}
              >
                <span className="font-medium"><bdi>{result.name}</bdi></span>
                {result.address ? <span className="block text-xs text-muted-foreground">{result.address}</span> : null}
              </button>
            ))}
          </div>
        ) : null}
        <input type="hidden" name={`${prefix}PlaceId`} value={place.placeId} />
        <input type="hidden" name={`${prefix}Lat`} value={place.lat ?? ""} />
        <input type="hidden" name={`${prefix}Lng`} value={place.lng ?? ""} />
      </div>
    </div>
  );
}

/** A plan's place fields: From and To for a transfer, one "Where" for anything else. */
export function PlanPlaceFields({
  kind,
  from = EMPTY_PLACE,
  to = EMPTY_PLACE,
}: {
  kind: string;
  from?: PlaceValue;
  to?: PlaceValue;
}) {
  const t = useT("schedule");
  const transfer = kind === "TRANSFER";
  // The first field stays mounted when the kind changes, so what was typed there is kept.
  return (
    // Stacked at every width: side by side, each half of the dialog is too narrow for the input and its button.
    <div className="grid gap-3">
      <PlaceField
        label={transfer ? t("form.from") : t("form.where")}
        prefix="place"
        defaultValue={from}
        placeholder={transfer ? t("form.fromPlaceholder") : t("form.wherePlaceholder")}
      />
      {transfer ? <PlaceField label={t("form.to")} prefix="to" defaultValue={to} placeholder={t("form.toPlaceholder")} /> : null}
    </div>
  );
}
