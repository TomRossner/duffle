import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const copy: Translation<Messages["copy"]> = {
  trigger: "Kopieren",
  useAsTemplate: "Als Vorlage nutzen",
  title: "{name} kopieren",
  description: "Eine neue Reise wie diese ({dates}), zu neuen Daten. Du bist der einzige Reisende, bis du andere einlädst.",
  name: "Name der neuen Reise",
  defaultName: "{name} (Kopie)",
  startDate: "Neues Startdatum",
  bring: "Mitnehmen",
  submit: "Kopie erstellen",
  left: "Ausgaben, Dokumente, Buchungsnummern, Sitzplätze und Häkchen bleiben bei der ursprünglichen Reise.",
  parts: {
    plans: {
      title: "Orte und Pläne",
      hint: "Ziele, Aktivitäten und Tagespläne, auf die neuen Daten verschoben.",
    },
    bookings: {
      title: "Buchungen",
      hint: "Flüge, Züge und Unterkünfte, ohne Buchungsnummern und Sitzplätze.",
    },
    todos: {
      title: "To-dos",
      hint: "Die To-do-Liste mit ihren Erinnerungen, alles unerledigt.",
    },
    packing: {
      title: "Gemeinsame Packliste",
      hint: "Was alle mitbringen sollen.",
    },
    budget: {
      title: "Budgetplan",
      hint: "Die Budgettabellen und ihre Zeilen, ohne Zahlungen.",
    },
  },
  template: {
    title: "Mit einer früheren Reise starten",
    hint: "Kopiere eine schon geplante Reise mit ihren Orten, Plänen und Listen zu neuen Daten.",
  },
  errors: {
    name: "Gib der neuen Reise einen Namen.",
    date: "Wähle das neue Startdatum.",
  },
};

export default copy;
