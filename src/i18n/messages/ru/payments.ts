import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const payments: Translation<Messages["payments"]> = {
  saved: "Сохранено.",
  profile: {
    title: "Возврат денег",
    hint: "Когда кто-то в поездке вам должен, в разделе «Рассчитаться» он увидит кнопки, чтобы сразу вам заплатить.",
  },
  form: {
    save: "Сохранить способы оплаты",
    paypal: "PayPal.me",
    paypalHint: "Ваше имя или ссылка PayPal.me. Сумма подставится сама.",
    revolut: "Revolut",
    revolutHint: "Ваш @tag или ссылка revolut.me.",
    bit: "Bit",
    bitHint: "Ваш мобильный номер или ссылка на оплату в Bit.",
  },
  pay: {
    paypal: "PayPal",
    revolut: "Revolut",
    bit: "Bit",
    bitPhone: "Bit {phone}",
    bitCopied: "Номер скопирован",
    bitPhoneHint: "Скопируйте номер и отправьте {amount} в Bit.",
  },
  errors: {
    paypal: "Это не похоже на имя или ссылку PayPal.me.",
    revolut: "Это не похоже на тег Revolut.",
    bit: "Введите израильский мобильный номер или ссылку на bitpay.co.il.",
  },
};

export default payments;
