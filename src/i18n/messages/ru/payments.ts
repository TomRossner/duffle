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
    bit: "Bit",
    bitHint: "Ваш мобильный номер или ссылка на оплату в Bit.",
    paybox: "PayBox",
    payboxHint: "Ваш мобильный номер или ссылка на оплату в PayBox.",
    show: "Показывать в «Рассчитаться»",
    usePhone: "Использовать мой номер {phone}",
  },
  pay: {
    copied: "Номер скопирован. В {service} вставьте его и отправьте {amount}.",
    phoneHint: "Открывает {service} и копирует номер",
    with: "Оплатить через",
  },
  errors: {
    paypal: "Это не похоже на имя или ссылку PayPal.me.",
    bit: "Введите израильский мобильный номер или ссылку на bitpay.co.il.",
    paybox: "Введите израильский мобильный номер или ссылку на оплату PayBox.",
  },
};

export default payments;
