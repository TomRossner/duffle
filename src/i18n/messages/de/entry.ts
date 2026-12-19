import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const entry: Translation<Messages["entry"]> = {
  title: "Einreise und Visa",
  hint: "Was jedes Land dieser Reise vom Pass der einzelnen Reisenden verlangt.",
  you: "Du",
  kinds: {
    home: "Heimatland",
    free: "Kein Visum nötig",
    freeDays: {
      one: "Visumfrei, {count} Tag",
      other: "Visumfrei, {count} Tage",
    },
    eta: "Online-ETA nötig",
    arrival: "Visum bei Ankunft",
    evisa: "E-Visum nötig",
    visa: "Visum nötig",
    refused: "Einreise verweigert",
  },
  unknown: "Keine Daten",
  noPassport: "Kein Pass angegeben",
  withPassport: "mit Pass aus {country}",
  expiry: {
    expired: "Dein Pass läuft am {date} ab, vor dem Ende der Reise. Erneuere ihn vor der Abreise.",
    soon: "Dein Pass läuft am {date} ab. Viele Länder verlangen 6 Monate Gültigkeit nach der Ausreise, prüf das vor der Reise.",
  },
  official: "Offizielle Regeln prüfen",
  addPassport: "Pass hinzufügen",
  confirmPassport: "Pass bestätigen",
  disclaimer: "Regeln ändern sich, prüf sie vor der Buchung.",
  passports: {
    title: "Pässe",
    hint: "Die Länder, deren Pass du hast. Reisen zeigen damit, was jedes Land von dir verlangt.",
    save: "Pässe speichern",
    saved: "Gespeichert.",
  },
};

export default entry;
