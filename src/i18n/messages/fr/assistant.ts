import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const assistant: Translation<Messages["assistant"]> = {
  title: "Demander à Packstork",
  description: "Demandez des changements pour ce voyage. Packstork les suggère, et rien ne change tant que vous ne les ajoutez pas.",
  missing: {
    title: "Ce qui manque",
    none: "Rien d'évident ne manque.",
    nights: "Pas d'hébergement pour les nuits du {range}.",
    fromAirport: "Rien de prévu pour quitter l'aéroport {airport} après l'atterrissage du {flight} le {date}.",
    toAirport: "Rien de prévu pour rejoindre l'aéroport {airport} pour le {flight} du {date}.",
    unbooked: {
      one: "{count} idée pas encore réservée, à {days} jours du départ.",
      other: "{count} idées pas encore réservées, à {days} jours du départ.",
    },
    insurance: "Pas encore d'assurance voyage pour ce voyage.",
    ask: "Demander à Packstork de compléter",
    askText: "Qu'est-ce qui nous manque ? Proposez de quoi combler les manques.",
  },
  ask: {
    label: "De quoi avez-vous besoin ?",
    placeholder: "Trouver un hébergement moins cher pour les trois dernières nuits",
    examples: "Par exemple",
    example1: "Trouver un hébergement moins cher pour les trois dernières nuits",
    example2: "Ajouter une excursion d'une journée un jour libre",
    example3: "Comment aller de l'aéroport à notre hébergement ?",
    example4: "Pluie jeudi : que faire à l'intérieur ?",
    submit: "Demander",
    sending: "Demande en cours…",
    notConfigured: "L'assistant a besoin de la connexion à l'IA, qui n'est pas configurée sur ce serveur.",
    privacy: "Packstork envoie à l'IA les lieux, les dates et les réservations du voyage, sans le nom ni l'e-mail de personne.",
  },
  requests: {
    title: "Suggestions",
  },
  status: {
    thinking: "Lecture du voyage…",
    searching: "Recherche : {query}",
    writing: "Rédaction des suggestions…",
    failed: "Packstork n'a pas pu répondre cette fois. Réessayez.",
    stale: "C'était trop long, la demande s'est arrêtée. Réessayez.",
    discarded: "Ignorée",
  },
  ops: {
    addStay: "Hébergement",
    addFlight: "Vol",
    addTransport: "Déplacements",
    addActivity: "Activité",
    addTask: "Tâche",
    addBudgetRow: "Budget",
    added: "Ajouté",
    notBooked: "Ajouté comme pas encore réservé",
    due: {
      one: "À faire {count} jour avant le voyage",
      other: "À faire {count} jours avant le voyage",
    },
    dueFirstDay: "À faire le premier jour du voyage",
    forEveryone: "Pour tout le monde",
    open: "Ouvrir",
  },
  actions: {
    add: {
      one: "Ajouter {count} changement au voyage",
      other: "Ajouter {count} changements au voyage",
    },
    dismiss: "Ignorer",
    adviceOnly: "Aucun changement à ajouter : cette réponse n'est qu'un conseil.",
  },
  errors: {
    empty: "Écrivez d'abord ce dont vous avez besoin.",
    limit: "Vous avez utilisé les {count} lancements du planificateur et de l'assistant prévus aujourd'hui. Réessayez demain.",
    busy: "Packstork répond encore à la dernière question sur ce voyage. Réessayez dans une minute.",
    notFound: "Cette suggestion n'existe plus.",
    notReady: "Cette suggestion n'est pas encore prête.",
    nothingChosen: "Choisissez au moins un changement à ajouter.",
    applyFailed: "Impossible d'ajouter ces changements. Rien n'a été modifié.",
    generic: "Un problème est survenu. Réessayez.",
  },
};

export default assistant;
