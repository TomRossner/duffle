import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const weather: Translation<Messages["weather"]> = {
  heading: "Vorhersage",
  sub: "Tägliches Wetter von Open-Meteo für die Daten jedes Reiseziels.",
  emptyTitle: "Noch keine Vorhersage",
  addDestination: "Reiseziel hinzufügen",
  emptyBody: "Die Vorhersage folgt deinen Reisezielen. Füge die Orte, an die ihr reist, mit ihren Daten auf der Karte hinzu, und ihr tägliches Wetter erscheint hier.",
  mm: "{value} mm",
  kmh: "{value} km/h",
  load: "Vorhersage laden",
  loading: "Vorhersage wird geladen...",
  saved: {
    one: "{count} Tag gespeichert.",
    other: "{count} Tage gespeichert.",
  },
  errors: {
    noDestinations: "Füge ein Reiseziel hinzu, bevor du das Wetter lädst.",
    tooEarly: "Für eine Vorhersage ist es noch zu früh. Schau etwa zwei Wochen vor der Reise wieder vorbei.",
    failed: "Die Vorhersage konnte gerade nicht geladen werden. Versuch es gleich noch einmal.",
  },
  page: {
    title: "Wetter",
    intro: "Die tägliche Vorhersage für jede Station, an den Tagen, an denen du dort bist.",
    rainDays: {
      one: "{count} Tag mit Regen oder Schnee",
      other: "{count} Tage mit Regen oder Schnee",
    },
    dry: "Durchgehend trocken",
    rain: "Regen oder Schnee",
    wind: "Wind",
  },
  waiting: {
    title: "Vorhersage folgt später",
    body: "Vorhersagen reichen etwa zwei Wochen voraus. Bis dahin siehst du, wie das Wetter an diesen Tagen meist ist. Lade die Vorhersage näher an der Reise erneut.",
  },
  typical: {
    temps: "Meist {low} – {high}",
    rainDays: {
      one: "Etwa {count} Tag mit Regen oder Schnee",
      other: "Etwa {count} Tage mit Regen oder Schnee",
    },
    dry: "Meist trocken",
    unavailable: "Kein vergangenes Wetter für diese Tage.",
    source: "Durchschnitt derselben Tage in den letzten {years} Jahren, von Open-Meteo. Keine Vorhersage.",
  },
  extremes: {
    warmest: "Wärmster Tag",
    coldest: "Kältester Tag",
  },
  detail: {
    open: "Wetter für {date} öffnen",
    feelsLike: "Gefühlt {min} bis {max}",
    hourly: "Stunde für Stunde",
    rain: "Regen oder Schnee",
    rainChance: "{chance} % Wahrscheinlichkeit",
    rainHours: {
      one: "{count} Stunde Regen oder Schnee",
      other: "{count} Stunden Regen oder Schnee",
    },
    noRain: "Kein Regen oder Schnee erwartet",
    wind: "Wind",
    gusts: "Böen bis {value} km/h",
    from: "Aus {direction}",
    compass: {
      n: "Nord",
      ne: "Nordost",
      e: "Ost",
      se: "Südost",
      s: "Süd",
      sw: "Südwest",
      w: "West",
      nw: "Nordwest",
    },
    uv: "UV-Index",
    uvLevel: {
      low: "Niedrig",
      moderate: "Mäßig",
      high: "Hoch",
      veryHigh: "Sehr hoch",
      extreme: "Extrem",
    },
    sun: "Tageslicht",
    sunrise: "Sonnenaufgang",
    sunset: "Sonnenuntergang",
    daylight: "{hours} Std. {minutes} Min. Tageslicht",
    loading: "Stündliche Details werden geladen…",
    failed: "Die stündlichen Details konnten gerade nicht geladen werden. Versuch es gleich noch einmal.",
    source: "Von Open-Meteo. Vorhersagen ändern sich, schau näher am Tag noch einmal nach.",
    hourlyKey: "% ist die Wahrscheinlichkeit für Regen oder Schnee, mm die erwartete Menge.",
  },
};

export default weather;
