import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const payments: Translation<Messages["payments"]> = {
  saved: "Guardado.",
  profile: {
    title: "Que te devuelvan el dinero",
    hint: "Cuando alguien del viaje te debe, «Saldar cuentas» le muestra botones para pagarte al momento.",
  },
  form: {
    save: "Guardar enlaces de pago",
    paypal: "PayPal.me",
    paypalHint: "Tu nombre o enlace de PayPal.me. El importe se rellena solo.",
    revolut: "Revolut",
    revolutHint: "Tu @tag o enlace revolut.me.",
    bit: "Bit",
    bitHint: "Tu número de móvil o un enlace de pago de Bit.",
  },
  pay: {
    paypal: "PayPal",
    revolut: "Revolut",
    bit: "Bit",
    bitPhone: "Bit {phone}",
    bitCopied: "Número copiado",
    bitPhoneHint: "Copia el número y envía {amount} en Bit.",
  },
  errors: {
    paypal: "Eso no parece un nombre o enlace de PayPal.me.",
    revolut: "Eso no parece un tag de Revolut.",
    bit: "Escribe un móvil israelí o un enlace de bitpay.co.il.",
  },
};

export default payments;
