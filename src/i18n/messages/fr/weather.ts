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
      one: "{count} jour de pluie ou de neige",
      other: "{count} jours de pluie ou de neige",
    },
    dry: "Sec tout du long",
    rain: "Pluie ou neige",
    wind: "Vent",
  },
  waiting: {
    title: "Prévisions à venir",
    body: "Les prévisions portent sur environ deux semaines. En attendant, voici le temps habituel à ces dates. Rechargez-les à l'approche du voyage.",
  },
  typical: {
    temps: "Habituellement {low} – {high}",
    rainDays: {
      one: "Environ {count} jour de pluie ou de neige",
      other: "Environ {count} jours de pluie ou de neige",
    },
    dry: "Habituellement sec",
    unavailable: "Pas de météo passée pour ces dates.",
    source: "Moyennes des mêmes dates sur les {years} dernières années, d'Open-Meteo. Ce n'est pas une prévision.",
  },
  extremes: {
    warmest: "Le plus doux",
    coldest: "Le plus froid",
  },
  detail: {
    open: "Ouvrir la météo du {date}",
    feelsLike: "Ressenti de {min} à {max}",
    hourly: "Heure par heure",
    rain: "Pluie ou neige",
    rainChance: "{chance} % de risque",
    rainHours: {
      one: "{count} heure de pluie ou de neige",
      other: "{count} heures de pluie ou de neige",
    },
    noRain: "Ni pluie ni neige prévue",
    wind: "Vent",
    gusts: "Rafales jusqu'à {value} km/h",
    from: "Direction : {direction}",
    compass: {
      n: "nord",
      ne: "nord-est",
      e: "est",
      se: "sud-est",
      s: "sud",
      sw: "sud-ouest",
      w: "ouest",
      nw: "nord-ouest",
    },
    uv: "Indice UV",
    uvLevel: {
      low: "Faible",
      moderate: "Modéré",
      high: "Élevé",
      veryHigh: "Très élevé",
      extreme: "Extrême",
    },
    sun: "Lumière du jour",
    sunrise: "Lever du soleil",
    sunset: "Coucher du soleil",
    daylight: "{hours} h {minutes} min de jour",
    loading: "Chargement des détails heure par heure…",
    failed: "Impossible de charger les détails pour l'instant. Réessayez dans un moment.",
    source: "Données Open-Meteo. Les prévisions évoluent, revenez vérifier à l'approche du jour.",
    hourlyKey: "% indique le risque de pluie ou de neige, mm la quantité attendue.",
  },
};

export default weather;
