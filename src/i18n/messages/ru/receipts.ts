import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const receipts: Translation<Messages["receipts"]> = {
  label: "Чек (необязательно)",
  replace: "Заменить чек",
  open: "Чек",
  remove: "Убрать чек",
  hint: "Фото или PDF чека заполнит расход.",
  nothing: "На чеке не нашлось суммы или названия магазина. Заполните расход вручную.",
  fields: {
    title: "название",
    amount: "сумма",
    currency: "валюта",
    date: "дата",
    category: "категория",
  },
  errors: {
    chooseFile: "Выберите фото или PDF чека.",
    readFailed: "Не удалось прочитать чек. Заполните расход вручную.",
  },
};

export default receipts;
