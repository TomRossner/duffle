import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const copy: Translation<Messages["copy"]> = {
  trigger: "Copier",
  useAsTemplate: "Utiliser comme modèle",
  title: "Copier {name}",
  description: "Un nouveau voyage comme celui-ci ({dates}), à d'autres dates. Vous en serez le seul voyageur jusqu'à ce que vous invitiez d'autres personnes.",
  name: "Nom du nouveau voyage",
  defaultName: "{name} (copie)",
  startDate: "Nouvelle date de début",
  bring: "À copier",
  submit: "Créer la copie",
  left: "Les dépenses, documents, numéros de confirmation, places et cases cochées restent dans l'original.",
  parts: {
    plans: {
      title: "Lieux et projets",
      hint: "Destinations, activités et projets du jour, décalés aux nouvelles dates.",
    },
    bookings: {
      title: "Réservations",
      hint: "Vols, trains et hébergements, sans numéros de confirmation ni places.",
    },
    todos: {
      title: "Tâches",
      hint: "La liste des tâches et ses rappels, toutes décochées.",
    },
    packing: {
      title: "Liste de bagages commune",
      hint: "Ce que chacun doit apporter.",
    },
    budget: {
      title: "Budget",
      hint: "Les feuilles de budget et leurs lignes, sans paiements.",
    },
  },
  template: {
    title: "Partir d'un voyage précédent",
    hint: "Copiez un voyage déjà préparé, avec ses lieux, projets et listes, à de nouvelles dates.",
  },
  errors: {
    name: "Donnez un nom au nouveau voyage.",
    date: "Choisissez la nouvelle date de début.",
  },
};

export default copy;
