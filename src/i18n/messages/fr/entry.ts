import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const entry: Translation<Messages["entry"]> = {
  title: "Entrée et visas",
  hint: "Ce que chaque pays du voyage demande au passeport de chaque voyageur.",
  you: "Vous",
  kinds: {
    home: "Pays d'origine",
    free: "Sans visa",
    freeDays: {
      one: "Sans visa, {count} jour",
      other: "Sans visa, {count} jours",
    },
    eta: "ETA en ligne requise",
    arrival: "Visa à l'arrivée",
    evisa: "e-visa requis",
    visa: "Visa requis",
    refused: "Entrée refusée",
  },
  unknown: "Pas de données",
  noPassport: "Passeport non indiqué",
  withPassport: "avec le passeport {country}",
  expiry: {
    expired: "Votre passeport expire le {date}, avant la fin du voyage. Renouvelez-le avant de partir.",
    soon: "Votre passeport expire le {date}. Beaucoup de pays exigent 6 mois de validité après la sortie : vérifiez avant de partir.",
  },
  official: "Vérifier les règles officielles",
  addPassport: "Ajouter votre passeport",
  confirmPassport: "Confirmer votre passeport",
  disclaimer: "Les règles changent : vérifiez avant de réserver.",
  passports: {
    title: "Passeports",
    hint: "Les pays dont vous avez le passeport. Les voyages s'en servent pour montrer ce que chaque pays vous demande.",
    save: "Enregistrer les passeports",
    saved: "Enregistré.",
  },
};

export default entry;
