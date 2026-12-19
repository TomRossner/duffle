import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "Heute",
  dayOf: "Tag {day} von {total}",
  next: "Als Nächstes: {title} um {time}, in {wait}",
  free: "Heute ist nichts geplant. Genieß den freien Tag.",
  allDay: "Ganztägig",
  now: "Jetzt",
  tonight: "Heute Nacht",
  nextFlight: "Dein nächster Flug",
  departsIn: "Abflug in {wait}",
  checkInOpen: "der Online-Check-in ist meist schon offen",
  checkInSoon: "der Online-Check-in öffnet meist in {wait}",
  checkIn: "Check-in: {name}",
  checkOut: "Check-out: {name}",
  airport: "Flughafen {code}",
};

export default today;
