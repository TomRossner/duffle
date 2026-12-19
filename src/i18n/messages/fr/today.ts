import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "Aujourd'hui",
  dayOf: "Jour {day} sur {total}",
  next: "Ensuite : {title} à {time}, dans {wait}",
  free: "Rien de prévu aujourd'hui. Profitez de cette journée libre.",
  allDay: "Toute la journée",
  now: "Maintenant",
  tonight: "Ce soir",
  nextFlight: "Votre prochain vol",
  departsIn: "Départ dans {wait}",
  checkInOpen: "l'enregistrement en ligne est en général déjà ouvert",
  checkInSoon: "l'enregistrement en ligne ouvre en général dans {wait}",
  checkIn: "Arrivée à {name}",
  checkOut: "Départ de {name}",
  airport: "Aéroport {code}",
};

export default today;
