import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const weather: Translation<Messages["weather"]> = {
  heading: "Prévisions",
  sub: "La météo quotidienne d'Open-Meteo pour les dates de chaque destination.",
  emptyTitle: "Pas encore de prévisions",
  addDestination: "Ajouter une destination",
  emptyBody: "Les prévisions suivent vos destinations. Ajoutez sur la carte les lieux où vous allez, avec leurs dates, et leur météo quotidienne apparaîtra ici.",
  mm: "{value} mm",
  kmh: "{value} km/h",
  load: "Charger les prévisions",
  loading: "Chargement des prévisions...",
  saved: {
    one: "{count} jour enregistré.",
    other: "{count} jours enregistrés.",
  },
  errors: {
    noDestinations: "Ajoutez une destination avant de charger la météo.",
    tooEarly: "Il est trop tôt pour des prévisions. Revenez environ deux semaines avant le voyage.",
    failed: "Impossible de charger les prévisions pour l'instant. Réessayez un peu plus tard.",
  },
  page: {
    title: "Météo",
    intro: "La météo jour par jour pour chaque étape, les jours où vous y êtes.",
    rainDays: {
      one: "{count} jour de pluie",
      other: "{count} jours de pluie",
    },
    dry: "Sec tout du long",
    rain: "Pluie",
    wind: "Vent",
  },
  waiting: {
    title: "Prévisions à venir",
    body: "Les prévisions portent sur environ deux semaines. Rechargez-les à l'approche de ces dates.",
  },
  extremes: {
    warmest: "Le plus doux",
    coldest: "Le plus froid",
  },
};

export default weather;
