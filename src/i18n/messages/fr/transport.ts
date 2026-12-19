import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const transport: Translation<Messages["transport"]> = {
  modes: {
    TRAIN: "Train",
    BUS: "Bus",
    FERRY: "Ferry",
    CAR: "Voiture de location",
    OTHER: "Autre",
  },
  form: {
    mode: "Type",
    operator: "Opérateur",
    company: "Loueur",
    number: "Numéro",
    carClass: "Voiture ou catégorie",
    from: "De",
    to: "À",
    pickUp: "Prise en charge",
    dropOff: "Restitution",
    departs: "Départ",
    arrives: "Arrivée",
    pickUpTime: "Heure de prise en charge",
    dropOffTime: "Heure de restitution",
    confirmation: "Confirmation",
    seats: "Places (facultatif)",
    travelers: "Voyageurs",
    drivers: "Conducteurs",
    notes: "Notes",
    save: "Enregistrer",
  },
  placeholders: {
    operator: {
      TRAIN: "SNCF",
      BUS: "FlixBus",
      FERRY: "Corsica Ferries",
      CAR: "Hertz",
      OTHER: "Compagnie",
    },
    number: {
      TRAIN: "TGV 6201",
      BUS: "N123",
      FERRY: "Traversée 7",
      CAR: "SUV compact",
      OTHER: "Numéro",
    },
    from: {
      TRAIN: "Paris Gare de Lyon",
      BUS: "Gare routière",
      FERRY: "Port de départ",
      CAR: "Comptoir de prise en charge",
      OTHER: "D'où ça part",
    },
    to: {
      TRAIN: "Marseille Saint-Charles",
      BUS: "Arrêt de bus",
      FERRY: "Port d'arrivée",
      CAR: "Comptoir de restitution",
      OTHER: "Où ça va",
    },
    seats: "Voiture 7, 42 et 43",
  },
  details: {
    seats: "Places",
    route: "Trajet",
    pickUpDropOff: "Prise en charge et restitution",
    cost: "Coût",
  },
  errors: {
    mode: "Choisissez un type de transport.",
    times: "Ajoutez les heures de départ et d'arrivée.",
    from: "Ajoutez le lieu de départ.",
    notFound: "Cette réservation n'est plus dans le voyage.",
  },
};

export default transport;
