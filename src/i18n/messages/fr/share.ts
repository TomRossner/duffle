import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const share: Translation<Messages["share"]> = {
  dialog: {
    title: "Lien pour la famille",
    description: "Une page en lecture seule avec l'itinéraire, les vols, les trains, les hébergements et les projets de chaque jour. Sans argent, documents, notes ni numéros de confirmation.",
    turnOn: "Créer un lien pour la famille",
    copy: "Copier le lien",
    reset: "Nouveau lien",
    turnOff: "Désactiver",
    resetHint: "Un nouveau lien désactive l'ancien.",
  },
  readOnly: "Lecture seule. Partagé par les voyageurs depuis Packstork.",
  travelers: "Voyageurs : {names}",
  route: "Itinéraire",
  bookings: "Vols et hébergements",
  days: "Jour par jour",
  dayNumber: "Jour {number}",
  free: "Rien de prévu pour l'instant.",
  day: {
    flight: "Vol {from} → {to}",
    flightDetail: "{number} · atterrit à {arrive}",
    transport: "{name} : {from} → {to}",
    arrives: "Arrivée à {arrive}",
    checkIn: "Arrivée : {name}",
    checkOut: "Départ : {name}",
  },
  footer: "Les heures sont celles du lieu où se trouvent les voyageurs.",
  errors: {
    admin: "Seuls les administrateurs du voyage peuvent modifier le lien pour la famille.",
  },
};

export default share;
