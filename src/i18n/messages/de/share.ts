import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const share: Translation<Messages["share"]> = {
  dialog: {
    title: "Link für die Familie",
    description: "Eine Seite nur zum Ansehen mit Route, Flügen, Zügen, Unterkünften und den Plänen jedes Tages. Ohne Geld, Dokumente, Notizen oder Buchungsnummern.",
    turnOn: "Familienlink erstellen",
    copy: "Link kopieren",
    reset: "Neuer Link",
    turnOff: "Ausschalten",
    resetHint: "Ein neuer Link macht den alten ungültig.",
  },
  readOnly: "Nur zum Ansehen. Von den Reisenden aus Packstork geteilt.",
  travelers: "Reisende: {names}",
  route: "Route",
  bookings: "Flüge und Unterkünfte",
  days: "Tag für Tag",
  dayNumber: "Tag {number}",
  free: "Noch nichts geplant.",
  day: {
    flight: "Flug {from} → {to}",
    flightDetail: "{number} · landet um {arrive}",
    transport: "{name}: {from} → {to}",
    arrives: "Ankunft {arrive}",
    checkIn: "Check-in: {name}",
    checkOut: "Check-out: {name}",
  },
  footer: "Die Zeiten sind Ortszeit der Reisenden.",
  errors: {
    admin: "Nur Reise-Admins können den Familienlink ändern.",
  },
};

export default share;
