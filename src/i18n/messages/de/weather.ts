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
      one: "{count} Tag mit Regen",
      other: "{count} Tage mit Regen",
    },
    dry: "Durchgehend trocken",
    rain: "Regen",
    wind: "Wind",
  },
  waiting: {
    title: "Vorhersage folgt später",
    body: "Vorhersagen reichen etwa zwei Wochen voraus. Lade die Vorhersage näher an diesen Terminen erneut.",
  },
  extremes: {
    warmest: "Wärmster Tag",
    coldest: "Kältester Tag",
  },
};

export default weather;
