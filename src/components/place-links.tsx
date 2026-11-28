"use client";

import { useId } from "react";
import { Menu } from "@base-ui/react/menu";
import { ChevronDown, Navigation, Route } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  googleMapsDirectionsUrl,
  googleMapsPlaceUrl,
  googleMapsRouteUrl,
  wazeUrl,
  type PlaceTarget,
} from "@/lib/place-links";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

function GoogleMapsIcon() {
  const filterId = useId().replace(/:/g, "");
  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  1 1 1 0 -0.15" />
        </filter>
      </svg>
      <img
        src="/Google_Maps_icon_(2026).svg.webp"
        alt=""
        className="size-4 shrink-0"
        style={{ filter: `url(#${filterId})` }}
      />
    </>
  );
}

function WazeIcon() {
  return (
    <img
      src="/waze-icon-design-can-use-web-mobile-app-vector-illustration-288650671.webp"
      alt=""
      className="size-4 shrink-0 object-contain"
    />
  );
}

// A stronger edge than the default outline, so the buttons stand out on the grey cards they sit on.
const linkButtonClass = cn(
  buttonVariants({ variant: "outline", size: "xs" }),
  "border-foreground/25 shadow-xs dark:border-foreground/25",
);

const menuItemClass =
  "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-base sm:gap-2 sm:px-2 sm:py-1.5 sm:text-sm [&_svg]:size-4 sm:[&_svg]:size-3.5 outline-none data-highlighted:bg-accent";

/** A button that opens Google Maps with the driving route between two places. */
export function RouteLink({ from, to, className }: { from: PlaceTarget; to: PlaceTarget; className?: string }) {
  const t = useT("schedule");
  const url = googleMapsRouteUrl(from, to);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" className={cn(linkButtonClass, "w-full sm:w-fit", className)}>
      <Route className="size-4" />
      {t("places.routeGoogle")}
    </a>
  );
}

export function PlaceLinks({
  place,
  label,
  className,
}: {
  place: PlaceTarget;
  label?: string;
  className?: string;
}) {
  const t = useT("schedule");
  const name = place.name?.trim() || place.address?.trim() || t("places.thisPlace");
  const maps = googleMapsPlaceUrl(place);
  const directions = googleMapsDirectionsUrl(place);
  const waze = wazeUrl(place);
  if (!maps && !directions && !waze) return null;

  return (
    <span className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      {label ? <span className="text-xs text-muted-foreground">{label}</span> : null}
      {/* On phones the buttons share a full-width row; from sm up they sit inline at their natural width. */}
      <span className="flex w-full items-center gap-1.5 *:flex-1 sm:inline-flex sm:w-auto sm:*:flex-none">
        {maps ? (
          <a
            href={maps}
            target="_blank"
            rel="noreferrer"
            className={linkButtonClass}
            aria-label={t("places.showOnMapsFor", { name })}
          >
            <GoogleMapsIcon />
            {t("places.showOnMaps")}
          </a>
        ) : null}
        {directions || waze ? (
          <Menu.Root>
            <Menu.Trigger
              className={linkButtonClass}
              aria-label={t("places.directionsTo", { name })}
            >
              <Navigation className="size-4" />
              {t("places.getDirections")}
              <ChevronDown className="size-3 opacity-60" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner className="z-[90] outline-none" sideOffset={4} align="start">
                <Menu.Popup className="min-w-52 sm:min-w-40 rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-md outline-none">
                  <p className="px-2 pt-1 pb-1.5 text-xs text-muted-foreground">{t("places.navigateWith")}</p>
                  {directions ? (
                    <Menu.LinkItem
                      href={directions}
                      target="_blank"
                      rel="noreferrer"
                      closeOnClick
                      className={menuItemClass}
                    >
                      <GoogleMapsIcon />
                      Google Maps
                    </Menu.LinkItem>
                  ) : null}
                  {waze ? (
                    <Menu.LinkItem href={waze} target="_blank" rel="noreferrer" closeOnClick className={menuItemClass}>
                      <WazeIcon />
                      Waze
                    </Menu.LinkItem>
                  ) : null}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        ) : null}
      </span>
    </span>
  );
}

/**
 * A compact icon button with the same choices as PlaceLinks in one menu: show the place on Google Maps, or
 * navigate there with Google Maps or Waze. With several places (a flight's two airports) each gets a section.
 */
export function DirectionsButton({
  places,
  route,
  className,
}: {
  places: { label?: string; place: PlaceTarget }[];
  /** A trip from one place to another (a transfer), offered first as a Google Maps route. */
  route?: { from: PlaceTarget; to: PlaceTarget } | null;
  className?: string;
}) {
  const t = useT("schedule");
  const routeUrl = route ? googleMapsRouteUrl(route.from, route.to) : null;
  const options = places
    .map(({ label, place }) => ({
      label,
      name: place.name?.trim() || place.address?.trim() || t("places.thisPlace"),
      maps: googleMapsPlaceUrl(place),
      directions: googleMapsDirectionsUrl(place),
      waze: wazeUrl(place),
    }))
    .filter((option) => option.maps || option.directions || option.waze);
  if (options.length === 0) return null;
  const title = options.length === 1 ? t("places.mapsFor", { name: options[0].name }) : t("places.maps");

  return (
    <Menu.Root>
      <Menu.Trigger
        className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "shrink-0 text-primary", className)}
        aria-label={title}
        title={title}
      >
        <Navigation />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-[90] outline-none" sideOffset={4} align="end">
          <Menu.Popup className="min-w-56 sm:min-w-48 rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-md outline-none">
            {routeUrl ? (
              <div className="mb-1 border-b pb-1">
                <Menu.LinkItem href={routeUrl} target="_blank" rel="noreferrer" closeOnClick className={menuItemClass}>
                  <Route className="text-primary" />
                  {t("places.routeGoogle")}
                </Menu.LinkItem>
              </div>
            ) : null}
            {options.map((option, index) => (
              <div key={index} className={cn(index > 0 && "mt-1 border-t pt-1")}>
                <p className="truncate px-2 pt-1 pb-1.5 text-xs text-muted-foreground">{option.label ?? option.name}</p>
                {option.maps ? (
                  <Menu.LinkItem href={option.maps} target="_blank" rel="noreferrer" closeOnClick className={menuItemClass}>
                    <GoogleMapsIcon />
                    {t("places.showOnMaps")}
                  </Menu.LinkItem>
                ) : null}
                {option.directions ? (
                  <Menu.LinkItem
                    href={option.directions}
                    target="_blank"
                    rel="noreferrer"
                    closeOnClick
                    className={menuItemClass}
                  >
                    <Navigation className="text-muted-foreground" />
                    {t("places.directionsGoogle")}
                  </Menu.LinkItem>
                ) : null}
                {option.waze ? (
                  <Menu.LinkItem href={option.waze} target="_blank" rel="noreferrer" closeOnClick className={menuItemClass}>
                    <WazeIcon />
                    {t("places.directionsWaze")}
                  </Menu.LinkItem>
                ) : null}
              </div>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
