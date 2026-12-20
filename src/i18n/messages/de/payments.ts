import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const payments: Translation<Messages["payments"]> = {
  saved: "Gespeichert.",
  profile: {
    title: "Geld zurückbekommen",
    hint: "Wenn dir jemand auf einer Reise Geld schuldet, zeigt ihm „Abrechnen“ Buttons, um dich direkt zu bezahlen.",
  },
  form: {
    save: "Zahlungsarten speichern",
    paypal: "PayPal.me",
    paypalHint: "Dein PayPal.me-Name oder -Link. Der Betrag wird ausgefüllt.",
    bit: "Bit",
    bitHint: "Deine Handynummer oder ein Bit-Zahlungslink.",
    paybox: "PayBox",
    payboxHint: "Deine Handynummer oder ein PayBox-Zahlungslink.",
    show: "Unter „Abrechnen“ anzeigen",
    usePhone: "Meine Nummer {phone} verwenden",
  },
  pay: {
    copied: "Nummer kopiert. Füge sie in {service} ein und sende {amount}.",
    phoneHint: "Öffnet {service} und kopiert die Nummer",
    with: "Bezahlen mit",
  },
  errors: {
    paypal: "Das sieht nicht nach einem PayPal.me-Namen oder -Link aus.",
    bit: "Gib eine israelische Handynummer oder einen Link auf bitpay.co.il ein.",
    paybox: "Gib eine israelische Handynummer oder einen PayBox-Zahlungslink ein.",
  },
};

export default payments;
