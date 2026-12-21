import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const todos: Translation<Messages["todos"]> = {
  head: {
    title: "To-dos",
    intro: "Was vor der Abreise erledigt werden muss, mit einer Erinnerung, wenn es fällig ist.",
    reminderHint: "Erinnerungen kommen um 9:00 Uhr deiner Zeit, in der Glocke und als Push-Mitteilung, wo Mitteilungen an sind. Abhaken beendet sie.",
    progress: "{done} von {total} erledigt",
  },
  add: "To-do hinzufügen",
  addDescription: "Alle auf der Reise sehen es. Wähle, wer es erledigt und wann erinnert wird.",
  editTitle: "{name} bearbeiten",
  editDescription: "Änderungen gelten für alle auf der Reise.",
  confirmDelete: "Möchtest du „{name}“ wirklich löschen?",
  empty: {
    title: "Noch nichts zu tun",
    body: "Füge Dinge hinzu wie eSIM einrichten, Reiseversicherung abschließen oder den Flughafentransfer buchen, und Packstork erinnert alle, die es erledigen müssen.",
  },
  fields: {
    title: "To-do",
    titlePlaceholder: "eSIM einrichten",
    note: "Notiz",
    notePlaceholder: "Optionale Details oder ein Link",
    who: "Wer erledigt es",
    everyone: "Alle, jede Person für sich",
    due: "Fällig",
    none: "Kein Fälligkeitsdatum",
    onTheDay: "Am ersten Reisetag",
    daysBefore: {
      one: "{count} Tag vor der Reise",
      other: "{count} Tage vor der Reise",
    },
    alsoRemind: "Zusätzlich erinnern",
    early: {
      week: "1 Woche vorher",
      twoWeeks: "2 Wochen vorher",
      month: "1 Monat vorher",
    },
    dayOne: "Am ersten Reisetag nachhaken, falls es noch offen ist",
    alsoRemindHint: "Frühere Erinnerungen zählen vom Fälligkeitsdatum zurück.",
    alsoRemindNeedsDue: "Wähle ein Fälligkeitsdatum, um Erinnerungen hinzuzufügen.",
  },
  sections: {
    open: "Zu erledigen",
    done: "Erledigt",
  },
  who: {
    everyone: "Alle",
    unassigned: "Niemand zugewiesen",
    you: "Du",
  },
  status: {
    overdue: "Überfällig seit {date}",
    today: "Heute fällig",
    upcoming: "Fällig am {date}",
    none: "Kein Fälligkeitsdatum",
  },
  when: {
    zero: "am ersten Tag",
    one: "{count} Tag vorher",
    other: "{count} Tage vorher",
  },
  extraReminders: {
    one: "+{count} Erinnerung",
    other: "+{count} Erinnerungen",
  },
  mark: "{name} als erledigt markieren",
  travelersDone: "{count} von {total} Reisenden fertig",
  onlyAssignee: "Nur {name} kann das abhaken.",
  home: {
    title: "Bald fällig",
    seeAll: "Zu den To-dos",
    empty: "Noch nichts auf der Liste. Füge hinzu, was vor der Reise zu erledigen ist.",
    add: "To-dos hinzufügen",
    allDone: "Alles erledigt. Für dich gibt es nichts mehr zu tun.",
    more: {
      one: "{count} weiteres To-do",
      other: "{count} weitere To-dos",
    },
  },
  errors: {
    title: "Schreib, was zu tun ist.",
    daysBefore: "Wähle, wann erinnert wird, bis zu 90 Tage vor der Reise.",
    who: "Wähle jemanden auf der Reise.",
    notFound: "Dieses To-do gehört nicht zu dieser Reise.",
    notYours: "Nur die Person, für die es ist, kann es abhaken.",
  },
};

export default todos;
