import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const payments: Translation<Messages["payments"]> = {
  saved: "Enregistré.",
  profile: {
    title: "Se faire rembourser",
    hint: "Quand quelqu'un du voyage vous doit de l'argent, « Équilibrer les comptes » lui montre des boutons pour vous payer tout de suite.",
  },
  form: {
    save: "Enregistrer les moyens de paiement",
    paypal: "PayPal.me",
    paypalHint: "Votre nom ou lien PayPal.me. Le montant est prérempli.",
    bit: "Bit",
    bitHint: "Votre numéro de mobile ou un lien de paiement Bit.",
    paybox: "PayBox",
    payboxHint: "Votre numéro de mobile ou un lien de paiement PayBox.",
    show: "Afficher dans « Équilibrer les comptes »",
    usePhone: "Utiliser mon numéro {phone}",
  },
  pay: {
    copied: "Numéro copié. Dans {service}, collez-le et envoyez {amount}.",
    phoneHint: "Ouvre {service} et copie le numéro",
    with: "Payer avec",
  },
  errors: {
    paypal: "Ce n'est pas un nom ou lien PayPal.me valide.",
    bit: "Saisissez un mobile israélien ou un lien sur bitpay.co.il.",
    paybox: "Saisissez un mobile israélien ou un lien de paiement PayBox.",
  },
};

export default payments;
