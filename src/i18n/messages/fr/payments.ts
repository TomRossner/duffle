import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const payments: Translation<Messages["payments"]> = {
  saved: "Enregistré.",
  profile: {
    title: "Se faire rembourser",
    hint: "Quand quelqu'un du voyage vous doit de l'argent, « Équilibrer les comptes » lui montre des boutons pour vous payer tout de suite.",
  },
  form: {
    save: "Enregistrer les liens de paiement",
    paypal: "PayPal.me",
    paypalHint: "Votre nom ou lien PayPal.me. Le montant est prérempli.",
    revolut: "Revolut",
    revolutHint: "Votre @tag ou lien revolut.me.",
    bit: "Bit",
    bitHint: "Votre numéro de mobile ou un lien de paiement Bit.",
  },
  pay: {
    paypal: "PayPal",
    revolut: "Revolut",
    bit: "Bit",
    bitPhone: "Bit {phone}",
    bitCopied: "Numéro copié",
    bitPhoneHint: "Copiez le numéro, puis envoyez {amount} dans Bit.",
  },
  errors: {
    paypal: "Ce n'est pas un nom ou lien PayPal.me valide.",
    revolut: "Ce n'est pas un tag Revolut valide.",
    bit: "Saisissez un mobile israélien ou un lien sur bitpay.co.il.",
  },
};

export default payments;
