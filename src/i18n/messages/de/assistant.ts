import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const assistant: Translation<Messages["assistant"]> = {
  title: "Frag Packstork",
  description: "Bitte um Änderungen an dieser Reise. Packstork schlägt sie vor, und nichts ändert sich, bis du sie hinzufügst.",
  missing: {
    title: "Was fehlt",
    none: "Es fehlt nichts Offensichtliches.",
    nights: "Keine Unterkunft für die Nächte {range}.",
    fromAirport: "Nichts geplant, um nach der Landung von {flight} am {date} vom Flughafen {airport} wegzukommen.",
    toAirport: "Nichts geplant, um für {flight} am {date} zum Flughafen {airport} zu kommen.",
    unbooked: {
      one: "{count} Idee ist noch nicht gebucht, und die Reise beginnt in {days} Tagen.",
      other: "{count} Ideen sind noch nicht gebucht, und die Reise beginnt in {days} Tagen.",
    },
    insurance: "Noch keine Reiseversicherung für die Reise.",
    ask: "Packstork die Lücken füllen lassen",
    askText: "Was fehlt uns noch? Schlag vor, wie wir die Lücken füllen.",
  },
  ask: {
    label: "Was brauchst du?",
    placeholder: "Finde eine günstigere Unterkunft für die letzten drei Nächte",
    examples: "Zum Beispiel",
    example1: "Finde eine günstigere Unterkunft für die letzten drei Nächte",
    example2: "Füge an einem freien Tag einen Tagesausflug hinzu",
    example3: "Wie kommen wir vom Flughafen zur Unterkunft?",
    example4: "Regen am Donnerstag: Was können wir drinnen machen?",
    submit: "Fragen",
    sending: "Wird gefragt…",
    notConfigured: "Der Assistent braucht die KI-Verbindung, und die ist auf diesem Server nicht eingerichtet.",
    privacy: "Packstork schickt die Orte, Daten und Buchungen der Reise an die KI, ohne Namen oder E-Mail-Adressen.",
  },
  requests: {
    title: "Vorschläge",
  },
  status: {
    thinking: "Reise wird gelesen…",
    searching: "Suche: {query}",
    writing: "Vorschläge werden geschrieben…",
    failed: "Packstork konnte diesmal nicht antworten. Frag einfach noch einmal.",
    stale: "Das hat zu lange gedauert und wurde abgebrochen. Frag einfach noch einmal.",
    discarded: "Verworfen",
  },
  ops: {
    addStay: "Unterkunft",
    addFlight: "Flug",
    addTransport: "Unterwegs",
    addActivity: "Aktivität",
    addTask: "To-do",
    addBudgetRow: "Budget",
    added: "Hinzugefügt",
    notBooked: "Als noch nicht gebucht hinzugefügt",
    due: {
      one: "Fällig {count} Tag vor der Reise",
      other: "Fällig {count} Tage vor der Reise",
    },
    dueFirstDay: "Fällig am ersten Reisetag",
    forEveryone: "Für alle",
    open: "Öffnen",
  },
  actions: {
    add: {
      one: "{count} Änderung zur Reise hinzufügen",
      other: "{count} Änderungen zur Reise hinzufügen",
    },
    dismiss: "Verwerfen",
    adviceOnly: "Nichts hinzuzufügen: Diese Antwort ist nur ein Rat.",
  },
  errors: {
    empty: "Schreib zuerst, was du brauchst.",
    limit: "Du hast die {count} Durchläufe von Planer und Assistent für heute aufgebraucht. Versuch es morgen wieder.",
    busy: "Packstork beantwortet noch die letzte Frage zu dieser Reise. Versuch es in einer Minute noch einmal.",
    notFound: "Diesen Vorschlag gibt es nicht mehr.",
    notReady: "Dieser Vorschlag ist noch nicht fertig.",
    nothingChosen: "Wähle mindestens eine Änderung zum Hinzufügen.",
    applyFailed: "Die Änderungen konnten nicht hinzugefügt werden. Es wurde nichts geändert.",
    generic: "Etwas ist schiefgelaufen. Versuch es noch einmal.",
  },
};

export default assistant;
