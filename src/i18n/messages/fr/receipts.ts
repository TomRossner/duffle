import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const receipts: Translation<Messages["receipts"]> = {
  label: "Reçu (facultatif)",
  replace: "Remplacer le reçu",
  open: "Reçu",
  remove: "Retirer le reçu",
  hint: "Une photo ou un PDF du reçu remplit la dépense.",
  nothing: "Aucun total ni commerçant trouvé sur ce reçu. Remplissez la dépense à la main.",
  fields: {
    title: "titre",
    amount: "montant",
    currency: "devise",
    date: "date",
    category: "catégorie",
  },
  errors: {
    chooseFile: "Choisissez une photo ou un PDF du reçu.",
    readFailed: "Impossible de lire ce reçu. Remplissez la dépense à la main.",
  },
};

export default receipts;
