"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { useEffect, useRef, useState } from "react";
import { AirlineLogo } from "@/components/airline-logo";
import { CountryFlag } from "@/components/country-flag";
import { Input } from "@/components/ui/input";
import { placeInEnglishAction } from "@/lib/actions/airport-search";
import { airportCodeOf } from "@/lib/flight-lookup";
import { cn } from "@/lib/utils";

/** [IATA code, name, city, country code] — built by scripts/build-flight-data.mjs. */
type Airport = [string, string, string, string];
/** [name, IATA code] */
type Airline = [string, string];

const LIMIT = 8;

let airportsPromise: Promise<Airport[]> | null = null;
let airportIndexPromise: Promise<Map<string, Airport>> | null = null;
let airlinesPromise: Promise<Airline[]> | null = null;

// The lists are large, so they load on first focus instead of with the page.
function loadAirports() {
  airportsPromise ??= import("@/lib/airports.json").then((data) => data.default as Airport[]);
  return airportsPromise;
}

function loadAirportIndex() {
  airportIndexPromise ??= loadAirports().then((airports) => new Map(airports.map((airport) => [airport[0], airport])));
  return airportIndexPromise;
}

/** The bundled details for an airport code, once the list has loaded. */
export function useAirport(code: string) {
  const [index, setIndex] = useState<Map<string, Airport> | null>(null);
  useEffect(() => {
    if (code) void loadAirportIndex().then(setIndex);
  }, [code]);
  return code ? (index?.get(code.toUpperCase()) ?? null) : null;
}

/** What an airport field shows once an airport is chosen: the code and the full airport name. */
function airportText([code, airportName]: Airport) {
  return `${code} · ${airportName}`;
}

function loadAirlines() {
  airlinesPromise ??= import("@/lib/airlines.json").then((data) => data.default as Airline[]);
  return airlinesPromise;
}

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Best matches first: exact code, then names/cities starting with the query, then anywhere. */
function rank<T>(items: T[], query: string, code: (item: T) => string, texts: (item: T) => string[]) {
  const needle = normalize(query);
  if (!needle) return [];
  const scored: { item: T; score: number }[] = [];
  for (const item of items) {
    const itemCode = code(item).toLowerCase();
    const words = texts(item).map(normalize);
    let score = -1;
    if (itemCode === needle) score = 0;
    else if (words.some((word) => word.startsWith(needle))) score = 1;
    else if (words.some((word) => word.split(/[\s\-/()]+/).some((part) => part.startsWith(needle)))) score = 2;
    else if (itemCode.startsWith(needle)) score = 3;
    else if (words.some((word) => word.includes(needle))) score = 4;
    if (score >= 0) scored.push({ item, score });
  }
  // Stable sort keeps the data order (bigger airports first) within a score.
  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, LIMIT)
    .map((entry) => entry.item);
}

function SuggestInput<T>({
  name,
  defaultValue,
  placeholder,
  required,
  load,
  match,
  toValue,
  itemKey,
  renderItem,
  toSubmitted,
  expandDefault,
  adornment,
  fallback,
}: {
  name: string;
  defaultValue: string;
  placeholder?: string;
  required?: boolean;
  load: () => Promise<T[]>;
  match: (items: T[], query: string) => T[];
  toValue: (item: T) => string;
  itemKey: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
  /** The submitted value for the field's text, when it differs from the text. */
  toSubmitted?: (text: string) => string;
  /** The text to show for the default value, once the items have loaded (a code → its full name). */
  expandDefault?: () => Promise<string | null>;
  /** Shown at the end of the field, for the current text. */
  adornment?: (text: string) => React.ReactNode;
  /** Slower suggestions, asked for (after a pause in typing) when the text has no matches of its own. */
  fallback?: (items: T[], query: string) => Promise<T[]> | null;
}) {
  const [value, setValue] = useState(defaultValue);
  const [items, setItems] = useState<T[] | null>(null);
  const [later, setLater] = useState<{ query: string; items: T[] } | null>(null);
  const local = items ? match(items, value) : [];
  const suggestions = local.length > 0 ? local : later?.query === value ? later.items : [];
  // The suggestion the list has highlighted: it looks chosen, so leaving the field with Tab takes it.
  const highlighted = useRef<T | undefined>(undefined);
  const choose = (item: T | undefined) => {
    if (item !== undefined && toValue(item) !== value) setValue(toValue(item));
  };

  useEffect(() => {
    if (!items || !fallback || match(items, value).length > 0) return;
    let current = true;
    const timer = setTimeout(() => {
      const pending = fallback(items, value);
      if (!pending) return;
      void pending.then((found) => {
        if (current) setLater({ query: value, items: found });
      });
    }, 350);
    return () => {
      current = false;
      clearTimeout(timer);
    };
    // match and fallback are new each render; the text and the loaded list are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, value]);
  const end = adornment?.(value);

  useEffect(() => {
    if (!defaultValue || !expandDefault) return;
    let current = true;
    void expandDefault().then((text) => {
      // Only replace the text if nobody has typed in the field meanwhile.
      if (current && text) setValue((now) => (now === defaultValue ? text : now));
    });
    return () => {
      current = false;
    };
    // The default only expands once, for the value the field mounted with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Autocomplete.Root
      name={toSubmitted ? undefined : name}
      required={required}
      value={value}
      onValueChange={setValue}
      filteredItems={suggestions}
      itemToStringValue={toValue}
      autoHighlight
      onItemHighlighted={(item) => {
        highlighted.current = item;
      }}
    >
      <div className="relative">
        <Autocomplete.Input
          render={<Input className={end ? "pe-10 sm:pe-10" : undefined} />}
          placeholder={placeholder}
          autoComplete="off"
          title={end ? value : undefined}
          onFocus={() => {
            if (!items) void load().then(setItems);
          }}
          onKeyDown={(event) => {
            if (event.key === "Tab" && !event.shiftKey && suggestions.length > 0) choose(highlighted.current ?? suggestions[0]);
          }}
          onBlur={() => {
            // Typed "tel a" and clicked away with one airport suggested: that airport is what was meant.
            if (suggestions.length === 1) choose(suggestions[0]);
          }}
        />
        {end ? (
          <span className="pointer-events-none absolute inset-y-0 end-2.5 flex items-center">{end}</span>
        ) : null}
      </div>
      {toSubmitted ? <input type="hidden" name={name} value={toSubmitted(value)} /> : null}
      <Autocomplete.Portal>
        <Autocomplete.Positioner className="z-50 outline-none" sideOffset={6}>
          <Autocomplete.Popup className="w-[max(var(--anchor-width),18rem)] max-w-[calc(100vw-1.5rem)] rounded-lg border border-border bg-popover text-sm text-popover-foreground shadow-md outline-none data-empty:hidden">
            <Autocomplete.List className="max-h-72 overflow-y-auto p-1 outline-none data-empty:p-0">
              {(item: T) => (
                <Autocomplete.Item
                  key={itemKey(item)}
                  value={item}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-base sm:gap-2 sm:px-2 sm:py-1.5 sm:text-sm outline-none select-none data-highlighted:bg-accent"
                >
                  {renderItem(item)}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}

/** Text in a script other than Latin ("תל אביב", "Москва"): the airport list is English, so it needs translating. */
const otherScript = (text: string) => /\p{L}/u.test(text) && !/^[\p{Script=Latin}\p{N}\p{P}\p{Zs}]+$/u.test(text);

/**
 * Airports for a place typed in another language: the place's English name from the server, then the
 * airports of that city, or else the country's biggest airports. Null when the text is in Latin letters.
 */
function airportsForPlace(airports: Airport[], query: string) {
  if (query.trim().length < 2 || !otherScript(query)) return null;
  return placeInEnglishAction(query).then((place) => {
    if (!place) return [];
    const inCountry = place.country ? airports.filter((airport) => airport[3] === place.country) : airports;
    const found: Airport[] = [];
    for (const name of place.names) {
      // "Tel Aviv-Yafo" is "Tel Aviv" in the list: try the name, then its part before a dash or comma.
      for (const needle of new Set([name, name.split(/[-,(]/)[0].trim()])) {
        for (const airport of rank(inCountry, needle, (item) => item[0], (item) => [item[2]])) {
          if (!found.includes(airport)) found.push(airport);
        }
      }
      if (found.length > 0) break;
    }
    // A country, or a place with no airport of its own: the country's biggest airports (the list is biggest first).
    return (found.length > 0 ? found : place.country ? inCountry : []).slice(0, LIMIT);
  });
}

export function AirportInput({
  name,
  defaultValue = "",
  placeholder,
  required,
}: {
  name: string;
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <SuggestInput<Airport>
      name={name}
      defaultValue={defaultValue}
      placeholder={placeholder}
      required={required}
      load={loadAirports}
      match={(airports, query) =>
        // A chosen airport's own text needs no suggestions.
        airports.some((airport) => airportText(airport) === query)
          ? []
          : rank(
              airports,
              query,
              (airport) => airport[0],
              (airport) => [airport[2], airport[1]],
            )
      }
      toValue={airportText}
      toSubmitted={airportCodeOf}
      expandDefault={() =>
        loadAirportIndex().then((index) => {
          const airport = index.get(airportCodeOf(defaultValue));
          return airport ? airportText(airport) : null;
        })
      }
      adornment={(text) => <AirportFlag text={text} />}
      fallback={airportsForPlace}
      itemKey={(airport) => airport[0]}
      renderItem={([code, airportName, city, country]) => (
        <>
          <span className="w-9 shrink-0 font-mono text-xs font-semibold">{code}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate">{city || airportName}</span>
            {city ? <span className="block truncate text-xs text-muted-foreground">{airportName}</span> : null}
          </span>
          {country ? <CountryFlag code={country} /> : null}
        </>
      )}
    />
  );
}

export function AirlineInput({
  name,
  defaultValue = "",
  required,
}: {
  name: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <SuggestInput<Airline>
      name={name}
      defaultValue={defaultValue}
      required={required}
      load={loadAirlines}
      match={(airlines, query) =>
        rank(
          airlines,
          query,
          (airline) => airline[1],
          (airline) => [airline[0]],
        )
      }
      toValue={(airline) => airline[0]}
      itemKey={(airline) => `${airline[0]}-${airline[1]}`}
      renderItem={([airlineName, code]) => (
        <>
          <AirlineLogo code={code} />
          <span className="min-w-0 flex-1 truncate">{airlineName}</span>
          <span className="shrink-0 font-mono text-xs text-muted-foreground">{code}</span>
        </>
      )}
    />
  );
}

/** The country flag for the airport in an airport field, as the suggestions show it. */
function AirportFlag({ text }: { text: string }) {
  const code = airportCodeOf(text);
  const airport = useAirport(/^[A-Z0-9]{3}$/.test(code) ? code : "");
  return airport?.[3] ? <CountryFlag code={airport[3]} /> : null;
}

/** An airport code with its full name and city, from the bundled list, for read-only summaries. */
export function AirportLabel({
  code,
  fallbackName = "",
  align = "start",
}: {
  code: string;
  fallbackName?: string;
  align?: "start" | "end";
}) {
  const airport = useAirport(code);
  const airportName = airport?.[1] || fallbackName;
  const city = airport?.[2] ?? "";
  return (
    // End-aligned with text-end, not justify-items-end: that sizes the name to its text, so a long
    // name grows past the column instead of wrapping inside it.
    <span className={cn("grid min-w-0", align === "end" && "text-end")}>
      <span className={cn("flex items-center gap-1.5", align === "end" && "flex-row-reverse")}>
        <span className="font-mono text-base font-semibold">{code}</span>
        {airport?.[3] ? <CountryFlag code={airport[3]} /> : null}
      </span>
      {airportName ? (
        // Two lines fit most names on a phone, where one line kept only a word or two.
        <span className="line-clamp-2 text-xs break-words text-muted-foreground" title={airportName}>
          {airportName}
          {city && !airportName.includes(city) ? `, ${city}` : ""}
        </span>
      ) : null}
    </span>
  );
}
