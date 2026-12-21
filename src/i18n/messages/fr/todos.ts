import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const todos: Translation<Messages["todos"]> = {
  head: {
    title: "À faire",
    intro: "Ce qu’il faut régler avant de partir, avec un rappel le moment venu.",
    reminderHint: "Les rappels arrivent à 9 h, heure locale, dans la cloche et par notification push là où elles sont activées. Cocher la tâche les arrête.",
    progress: "{done} sur {total} faites",
  },
  add: "Ajouter une tâche",
  addDescription: "Tout le monde dans le voyage la voit. Choisissez qui s’en charge et quand le rappel arrive.",
  editTitle: "Modifier {name}",
  editDescription: "Les modifications s’appliquent à tout le voyage.",
  confirmDelete: "Voulez-vous vraiment supprimer « {name} » ?",
  empty: {
    title: "Rien à faire pour l’instant",
    body: "Ajoutez par exemple configurer l’eSIM, souscrire l’assurance voyage ou réserver le transfert aéroport, et Packstork le rappellera à qui de droit.",
  },
  fields: {
    title: "Tâche",
    titlePlaceholder: "Configurer l’eSIM",
    note: "Note",
    notePlaceholder: "Détails ou lien, facultatif",
    who: "Qui s’en charge",
    everyone: "Tout le monde, chacun la sienne",
    due: "Échéance",
    none: "Pas d’échéance",
    onTheDay: "Le premier jour du voyage",
    daysBefore: {
      one: "{count} jour avant le voyage",
      other: "{count} jours avant le voyage",
    },
    alsoRemind: "Rappeler aussi",
    early: {
      week: "1 semaine avant",
      twoWeeks: "2 semaines avant",
      month: "1 mois avant",
    },
    dayOne: "Relancer le premier jour du voyage si ce n’est toujours pas fait",
    alsoRemindHint: "Les rappels anticipés se comptent à partir de l’échéance.",
    alsoRemindNeedsDue: "Choisissez une échéance pour ajouter des rappels.",
  },
  sections: {
    open: "À faire",
    done: "Fait",
  },
  who: {
    everyone: "Tout le monde",
    unassigned: "Personne",
    you: "Vous",
  },
  status: {
    overdue: "En retard depuis le {date}",
    today: "À faire aujourd’hui",
    upcoming: "Pour le {date}",
    none: "Pas d’échéance",
  },
  when: {
    zero: "le premier jour",
    one: "{count} jour avant",
    other: "{count} jours avant",
  },
  extraReminders: {
    one: "+{count} rappel",
    other: "+{count} rappels",
  },
  mark: "Marquer {name} comme fait",
  travelersDone: "{count} voyageurs sur {total} ont fini",
  onlyAssignee: "Seul·e {name} peut la cocher.",
  home: {
    title: "Bientôt dû",
    seeAll: "Voir les tâches",
    empty: "La liste est vide. Ajoutez ce qu’il faut régler avant le voyage.",
    add: "Ajouter des tâches",
    allDone: "Tout est prêt. Il ne vous reste rien à faire.",
    more: {
      one: "Encore {count} tâche",
      other: "Encore {count} tâches",
    },
  },
  errors: {
    title: "Indiquez ce qu’il faut faire.",
    daysBefore: "Choisissez quand rappeler, jusqu’à 90 jours avant le voyage.",
    who: "Choisissez une personne du voyage.",
    notFound: "Cette tâche ne fait pas partie de ce voyage.",
    notYours: "Seule la personne concernée peut la cocher.",
  },
};

export default todos;
