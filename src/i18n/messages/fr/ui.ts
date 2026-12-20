import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const ui: Translation<Messages["ui"]> = {
  openEmailLink: "Ouvrir le lien de l'e-mail",
  smtpNote: " (affiché car SMTP n'est pas configuré)",
  inviteLinkHint: "Partagez ce lien avec le voyageur. Il correspond à l'e-mail saisi.",
  confirmTitle: "Vous êtes sûr ?",
  confirmGeneric: "Voulez-vous vraiment faire cela ?",
  costOptional: "Coût (facultatif)",
  currency: "Devise",
  decrease: "Diminuer",
  increase: "Augmenter",
  rateOptional: "Taux de change (facultatif)",
  rateNotNeeded: "Inutile",
  ratePlaceholder: "1 {currency} = ? {base}",
  rateSame: "Les montants en {base} n'ont pas besoin de conversion.",
  rateHint: "Combien de {base} vaut un {currency}. Laissez vide pour utiliser le taux du jour.",
  tripCurrency: "Devise du voyage",
  dateRange: {
    dates: "Dates",
    date: "Date",
    placeholder: "Choisir les dates",
    placeholderOne: "Choisir une date",
    pickStart: "Choisissez le premier jour",
    pickEnd: "Choisissez maintenant le dernier jour",
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    month: "Mois",
    year: "Année",
    clear: "Effacer",
    required: "Choisissez les dates.",
    requiredOne: "Choisissez une date.",
  },
};

export default ui;
