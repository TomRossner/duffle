import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const booking: Translation<Messages["booking"]> = {
  idea: "Noch nicht gebucht",
  estimate: "Etwa {price}",
  checked: "geprüft am {date}",
  book: "Buchen",
  bookedIt: "Gebucht",
  bookedItHint: "{name} als gebucht markieren",
  marked: "Als gebucht markiert. Die Bestätigung kannst du unter Bearbeiten ergänzen.",
  notFound: "Diesen Plan gibt es nicht mehr. Lade die Seite neu.",
};

export default booking;
