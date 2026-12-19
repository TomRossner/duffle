import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const payments: Translation<Messages["payments"]> = {
  saved: "Gespeichert.",
  profile: {
    title: "Geld zurückbekommen",
    hint: "Wenn dir jemand auf einer Reise Geld schuldet, zeigt ihm „Abrechnen“ Buttons, um dich direkt zu bezahlen.",
  },
  form: {
    save: "Zahlungslinks speichern",
    paypal: "PayPal.me",
    paypalHint: "Dein PayPal.me-Name oder -Link. Der Betrag wird ausgefüllt.",
    revolut: "Revolut",
    revolutHint: "Dein Revolut-@Tag oder revolut.me-Link.",
    bit: "Bit",
    bitHint: "Deine Handynummer oder ein Bit-Zahlungslink.",
  },
  pay: {
    paypal: "PayPal",
    revolut: "Revolut",
    bit: "Bit",
    bitPhone: "Bit {phone}",
    bitCopied: "Nummer kopiert",
    bitPhoneHint: "Kopiere die Nummer und sende {amount} in Bit.",
  },
  errors: {
    paypal: "Das sieht nicht nach einem PayPal.me-Namen oder -Link aus.",
    revolut: "Das sieht nicht nach einem Revolut-Tag aus.",
    bit: "Gib eine israelische Handynummer oder einen Link auf bitpay.co.il ein.",
  },
};

export default payments;
