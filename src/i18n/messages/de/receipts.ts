import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const receipts: Translation<Messages["receipts"]> = {
  label: "Beleg (optional)",
  replace: "Beleg ersetzen",
  open: "Beleg",
  remove: "Beleg entfernen",
  hint: "Ein Foto oder PDF des Belegs füllt die Ausgabe aus.",
  nothing: "Auf diesem Beleg wurde weder Betrag noch Händler gefunden. Trag die Ausgabe von Hand ein.",
  fields: {
    title: "Titel",
    amount: "Betrag",
    currency: "Währung",
    date: "Datum",
    category: "Kategorie",
  },
  errors: {
    chooseFile: "Wähle ein Foto oder PDF des Belegs.",
    readFailed: "Der Beleg ließ sich nicht lesen. Trag die Ausgabe von Hand ein.",
  },
};

export default receipts;
