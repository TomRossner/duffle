import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const booking: Translation<Messages["booking"]> = {
  idea: "Pas encore réservé",
  estimate: "Environ {price}",
  checked: "vérifié le {date}",
  book: "Réserver",
  bookedIt: "C'est réservé",
  bookedItHint: "Marquer {name} comme réservé",
  marked: "Marqué comme réservé. Ajoutez la confirmation dans Modifier.",
  notFound: "Ce plan n'existe plus. Actualisez la page.",
};

export default booking;
