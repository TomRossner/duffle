import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "Vos voyages, hors ligne",
  intro: "Vous êtes hors ligne. Voici la copie de vos voyages en cours et à venir enregistrée sur cet appareil. Elle ne peut pas être modifiée avant le retour de la connexion.",
  saved: "Enregistré {time}",
  back: "Tous les voyages",
  stays: "Hébergements",
  documents: "Documents",
  travelers: "Voyageurs",
  nothing: "Aucun voyage n'est enregistré sur cet appareil.",
  none: "Aucun document enregistré.",
  retry: "Réessayer",
  confirmation: "Confirmation : {code}",
  seats: "Places : {seats}",
  arrives: "arrivée à {time}",
  checkIn: "Arrivée : {name}",
  checkOut: "Départ : {name}",
  allDay: "Toute la journée",
};

export default offline;
