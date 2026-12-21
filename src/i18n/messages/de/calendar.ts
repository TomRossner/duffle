import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const calendar: Translation<Messages["calendar"]> = {
  feed: {
    name: "Packstork-Reisen",
    flight: "{flight}: {from} → {to}",
    transport: "{name}: {from} → {to}",
    airport: "Flughafen {code}",
    arrives: "Ankunft in {place} um {time} Ortszeit",
    seats: "Sitzplätze: {seats}",
    confirmation: "Buchungsnummer: {code}",
    checkIn: "Check-in: {name}",
    checkOut: "Check-out: {name}",
  },
  profile: {
    title: "Kalender-Abo",
    hint: "Sieh deine Flüge, Züge, Unterkünfte und Pläne in Google, Apple oder Outlook Kalender. Änderungen in Packstork erscheinen dort von selbst.",
    turnOn: "Kalender-Abo einschalten",
    copy: "Kalenderadresse kopieren",
    google: "Google Kalender",
    apple: "Apple Kalender",
    outlook: "Outlook",
    private: "Wer diese Adresse hat, sieht die Pläne deiner Reisen. Behalte sie für dich; falls sie in Umlauf gerät, hol dir eine neue.",
    reset: "Neue Adresse",
    turnOff: "Ausschalten",
  },
};

export default calendar;
