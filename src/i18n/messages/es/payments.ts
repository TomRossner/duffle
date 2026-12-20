import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const payments: Translation<Messages["payments"]> = {
  saved: "Guardado.",
  profile: {
    title: "Que te devuelvan el dinero",
    hint: "Cuando alguien del viaje te debe, «Saldar cuentas» le muestra botones para pagarte al momento.",
  },
  form: {
    save: "Guardar formas de pago",
    paypal: "PayPal.me",
    paypalHint: "Tu nombre o enlace de PayPal.me. El importe se rellena solo.",
    bit: "Bit",
    bitHint: "Tu número de móvil o un enlace de pago de Bit.",
    paybox: "PayBox",
    payboxHint: "Tu número de móvil o un enlace de pago de PayBox.",
    show: "Mostrar en «Saldar cuentas»",
    usePhone: "Usar mi número {phone}",
  },
  pay: {
    copied: "Número copiado. En {service}, pégalo y envía {amount}.",
    phoneHint: "Abre {service} y copia el número",
    with: "Pagar con",
  },
  errors: {
    paypal: "Eso no parece un nombre o enlace de PayPal.me.",
    bit: "Escribe un móvil israelí o un enlace de bitpay.co.il.",
    paybox: "Escribe un móvil israelí o un enlace de pago de PayBox.",
  },
};

export default payments;
