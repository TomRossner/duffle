import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "Deine Reisen, offline",
  intro: "Du bist offline. Das ist die auf diesem Gerät gespeicherte Kopie deiner laufenden und kommenden Reisen. Ändern kannst du sie erst wieder mit Verbindung.",
  saved: "Gespeichert {time}",
  back: "Alle Reisen",
  stays: "Unterkünfte",
  documents: "Dokumente",
  travelers: "Reisende",
  nothing: "Auf diesem Gerät sind keine Reisen gespeichert.",
  none: "Keine Dokumente gespeichert.",
  retry: "Erneut versuchen",
  confirmation: "Buchungsnummer: {code}",
  seats: "Sitzplätze: {seats}",
  arrives: "Ankunft {time}",
  checkIn: "Check-in: {name}",
  checkOut: "Check-out: {name}",
  allDay: "Ganztägig",
};

export default offline;
