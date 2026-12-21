import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const calendar: Translation<Messages["calendar"]> = {
  feed: {
    name: "Voyages Packstork",
    flight: "{flight} : {from} → {to}",
    transport: "{name} : {from} → {to}",
    airport: "Aéroport {code}",
    arrives: "Arrivée à {place} à {time}, heure locale",
    seats: "Places : {seats}",
    confirmation: "Confirmation : {code}",
    checkIn: "Arrivée : {name}",
    checkOut: "Départ : {name}",
  },
  profile: {
    title: "Agenda synchronisé",
    hint: "Retrouvez vos vols, trains, hébergements et projets dans Google, Apple ou Outlook Agenda. Les changements dans Packstork s'y affichent tout seuls.",
    turnOn: "Activer l'agenda",
    copy: "Copier l'adresse de l'agenda",
    google: "Google Agenda",
    apple: "Calendrier Apple",
    outlook: "Outlook",
    private: "Toute personne ayant cette adresse voit les projets de vos voyages. Gardez-la pour vous ; si elle circule, créez-en une nouvelle.",
    reset: "Nouvelle adresse",
    turnOff: "Désactiver",
  },
};

export default calendar;
