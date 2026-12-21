"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

export type MapMarker = {
  id: string;
  lat: number;
  lng: number;
  label: string;
};

type MapsLibrary = {
  Map: new (
    element: HTMLElement,
    options: {
      center: { lat: number; lng: number };
      zoom: number;
      mapId: string;
      colorScheme?: string;
      disableDefaultUI?: boolean;
      zoomControl?: boolean;
      fullscreenControl?: boolean;
    },
  ) => {
    fitBounds: (bounds: unknown, padding?: number) => void;
    panTo: (position: { lat: number; lng: number }) => void;
  };
  AdvancedMarkerElement: new (options: {
    position: { lat: number; lng: number };
    map: unknown;
    title: string;
    content?: HTMLElement;
    gmpClickable?: boolean;
  }) => unknown;
  LatLngBounds: new () => {
    extend: (position: { lat: number; lng: number }) => void;
  };
};

type LibraryRecord = Record<string, unknown>;

type GoogleNamespace = {
  maps: {
    importLibrary?: (name: string) => Promise<LibraryRecord>;
  } & LibraryRecord;
};

function constructorOf<T>(value: unknown): T | null {
  return typeof value === "function" ? (value as T) : null;
}

declare global {
  interface Window {
    google?: GoogleNamespace;
    gm_authFailure?: () => void;
    __packstorkMapsReady?: () => void;
  }
}

let mapsLoader: Promise<GoogleNamespace["maps"]> | null = null;

/**
 * Loads the Maps script once and resolves when Google calls back, i.e. once `importLibrary` is usable.
 * Waiting for `window.google.maps` alone is not enough: on a cold load it exists before the API is ready.
 */
function loadGoogleMaps(apiKey: string, language: string) {
  if (window.google?.maps && typeof window.google.maps.importLibrary === "function") {
    return Promise.resolve(window.google.maps);
  }
  if (mapsLoader) return mapsLoader;
  mapsLoader = new Promise((resolve, reject) => {
    window.__packstorkMapsReady = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps did not initialise."));
    };
    document.getElementById("google-maps-js")?.remove();
    const script = document.createElement("script");
    script.id = "google-maps-js";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&language=${encodeURIComponent(language)}&loading=async&callback=__packstorkMapsReady`;
    script.async = true;
    script.onerror = () => {
      script.remove();
      reject(new Error("Google Maps failed to load."));
    };
    document.head.appendChild(script);
  });
  // Let a later mount try again after a failed load.
  mapsLoader.catch(() => {
    mapsLoader = null;
  });
  return mapsLoader;
}

/** Advanced markers need a map ID. Google's demo ID works without setup; set GOOGLE_MAPS_MAP_ID for your own. */
const DEMO_MAP_ID = "DEMO_MAP_ID";

/**
 * Pins and the destination list point at each other through this window event: `source` says which side
 * sent it, so each only reacts to the other.
 */
export const PIN_EVENT = "duffle:pin";
export type PinEventDetail = { id: string; source: "map" | "list"; /** Also move the map to the pin. */ pan?: boolean };

export function focusPin(id: string, source: PinEventDetail["source"], pan = false) {
  window.dispatchEvent(new CustomEvent<PinEventDetail>(PIN_EVENT, { detail: { id, source, pan } }));
}

export function MapView({
  apiKey,
  mapId,
  markers,
  className,
}: {
  apiKey: string;
  mapId?: string;
  markers: MapMarker[];
  className?: string;
}) {
  const locale = useLocale();
  const t = useT("map");
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(!apiKey);

  const markerKey = markers.map((marker) => `${marker.id}:${marker.lat}:${marker.lng}:${marker.label}`).join("|");
  const mapRef = useRef<InstanceType<MapsLibrary["Map"]> | null>(null);
  const [pins] = useState(() => new Map<string, { element: HTMLElement; position: { lat: number; lng: number } }>());
  const highlight = (id: string) => {
    // Stops at the same spot share one pin element, so pick it first, then light up only that one.
    const active = pins.get(id)?.element;
    for (const pin of pins.values()) pin.element.toggleAttribute("data-active", pin.element === active);
  };

  // A destination hovered in the list lights up its pin; tapping or focusing it also brings the pin into view.
  useEffect(() => {
    const onPin = (event: Event) => {
      const { id, source, pan } = (event as CustomEvent<PinEventDetail>).detail;
      if (source !== "list") return;
      highlight(id);
      const pin = pins.get(id);
      if (pin && pan) mapRef.current?.panTo(pin.position);
    };
    window.addEventListener(PIN_EVENT, onPin);
    return () => window.removeEventListener(PIN_EVENT, onPin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!apiKey || !ref.current) return;

    let cancelled = false;
    let errorTimer = 0;
    const previousAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      if (!cancelled) setFailed(true);
      previousAuthFailure?.();
    };

    const draw = async () => {
      const bootstrap = await loadGoogleMaps(apiKey, locale);
      if (!ref.current || cancelled) return;
      const load = async (name: string) =>
        typeof bootstrap.importLibrary === "function" ? bootstrap.importLibrary(name) : bootstrap;
      const [mapsLibrary, coreLibrary, markerLibrary] = await Promise.all([load("maps"), load("core"), load("marker")]);
      const MapCtor = constructorOf<MapsLibrary["Map"]>(mapsLibrary.Map);
      const BoundsCtor = constructorOf<MapsLibrary["LatLngBounds"]>(coreLibrary.LatLngBounds);
      const MarkerCtor = constructorOf<MapsLibrary["AdvancedMarkerElement"]>(markerLibrary.AdvancedMarkerElement);
      if (!ref.current || cancelled) return;
      if (!MapCtor) {
        setFailed(true);
        return;
      }

      const center = markers[0] ?? { lat: 20, lng: 0 };
      let map: InstanceType<MapsLibrary["Map"]>;
      try {
        map = new MapCtor(ref.current, {
          center: { lat: center.lat, lng: center.lng },
          zoom: markers.length ? 6 : 2,
          mapId: mapId || DEMO_MAP_ID,
          // Light or dark tiles to match the theme chosen in the profile, or else the device.
          colorScheme:
            document.documentElement.dataset.theme === "dark"
              ? "DARK"
              : document.documentElement.dataset.theme === "light"
                ? "LIGHT"
                : "FOLLOW_SYSTEM",
          disableDefaultUI: true,
          // Phones zoom with a pinch, so the buttons would only cover the small map there.
          zoomControl: !window.matchMedia("(max-width: 639px)").matches,
          fullscreenControl: true,
        });
      } catch {
        if (!cancelled) setFailed(true);
        return;
      }
      // Numbered pins, matching the numbers on the destination cards. Stops at the same spot (like flying in
      // and out of one airport) share a pin, "1 · 3", so neither hides the other.
      pins.clear();
      const groups = new Map<string, { position: { lat: number; lng: number }; stops: { id: string; number: number; label: string }[] }>();
      markers.forEach((marker, index) => {
        const key = `${marker.lat.toFixed(3)},${marker.lng.toFixed(3)}`;
        const group = groups.get(key) ?? { position: { lat: marker.lat, lng: marker.lng }, stops: [] };
        group.stops.push({ id: marker.id, number: index + 1, label: marker.label });
        groups.set(key, group);
      });
      for (const { position, stops } of groups.values()) {
        const pin = document.createElement("button");
        pin.type = "button";
        pin.className = "map-pin";
        pin.textContent = stops.map((stop) => stop.number).join(" · ");
        pin.setAttribute(
          "aria-label",
          stops.map((stop) => t("head.pin", { number: stop.number, name: stop.label })).join(", "),
        );
        pin.addEventListener("click", () => {
          highlight(stops[0].id);
          focusPin(stops[0].id, "map");
        });
        for (const stop of stops) pins.set(stop.id, { element: pin, position });
        if (MarkerCtor) {
          new MarkerCtor({ position, map, title: stops.map((stop) => stop.label).join(", "), content: pin, gmpClickable: true });
        }
      }
      mapRef.current = map;
      if (markers.length > 1 && BoundsCtor) {
        const bounds = new BoundsCtor();
        for (const marker of markers) bounds.extend({ lat: marker.lat, lng: marker.lng });
        map.fitBounds(bounds, 48);
      }
      errorTimer = window.setTimeout(() => {
        if (!cancelled && ref.current?.querySelector(".gm-err-container, .gm-err-message")) setFailed(true);
      }, 800);
    };

    draw().catch(() => {
      if (!cancelled) setFailed(true);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(errorTimer);
      window.gm_authFailure = previousAuthFailure;
    };
    // markerKey tracks pin changes without restarting the map on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, mapId, markerKey, locale]);

  if (!apiKey || failed) {
    return <FallbackPlot markers={markers} missingKey={!apiKey} className={className} />;
  }

  return (
    <div
      ref={ref}
      className={cn("h-64 w-full overflow-hidden rounded-3xl bg-secondary shadow-soft ring-1 ring-foreground/[0.05] sm:h-[480px]", className)}
    />
  );
}

function FallbackPlot({ markers, missingKey, className }: { markers: MapMarker[]; missingKey: boolean; className?: string }) {
  const t = useT("map");
  if (markers.length === 0) {
    return (
      <div
        className={cn(
          "grid h-64 place-items-center rounded-3xl bg-secondary px-4 text-center text-sm text-muted-foreground sm:h-[320px]",
          className,
        )}
      >
        {missingKey ? t("view.noKey") : t("view.addOne")}
      </div>
    );
  }

  const lats = markers.map((marker) => marker.lat);
  const lngs = markers.map((marker) => marker.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(maxLat - minLat, 0.5);
  const lngSpan = Math.max(maxLng - minLng, 0.5);

  return (
    <div className="grid gap-3">
      <div className={cn("relative h-64 rounded-3xl bg-secondary shadow-soft ring-1 ring-foreground/[0.05] sm:h-[320px]", className)}>
        {markers.map((marker, index) => {
          const x = ((marker.lng - minLng) / lngSpan) * 80 + 10;
          const y = (1 - (marker.lat - minLat) / latSpan) * 80 + 10;
          return (
            <span
              key={marker.id}
              title={marker.label}
              className="absolute inline-flex max-w-40 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-card py-1 ps-1 pe-2.5 text-xs font-medium shadow-soft"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[0.6875rem] text-primary-foreground">
                {index + 1}
              </span>
              <span className="truncate"><bdi>{marker.label}</bdi></span>
            </span>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">
        {missingKey ? t("view.sketchNoKey") : t("view.sketchFailed")}
      </p>
    </div>
  );
}
