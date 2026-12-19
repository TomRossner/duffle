import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const entry: Translation<Messages["entry"]> = {
  title: "Въезд и визы",
  hint: "Что каждая страна поездки требует от паспорта каждого путешественника.",
  you: "Вы",
  kinds: {
    home: "Своя страна",
    free: "Виза не нужна",
    freeDays: {
      one: "Без визы, {count} день",
      few: "Без визы, {count} дня",
      many: "Без визы, {count} дней",
      other: "Без визы, {count} дня",
    },
    eta: "Нужна онлайн-ETA",
    arrival: "Виза по прибытии",
    evisa: "Нужна электронная виза",
    visa: "Нужна виза",
    refused: "Въезд запрещён",
  },
  unknown: "Нет данных",
  noPassport: "Паспорт не указан",
  withPassport: "с паспортом: {country}",
  expiry: {
    expired: "Срок паспорта истекает {date}, до конца поездки. Продлите его до отъезда.",
    soon: "Срок паспорта истекает {date}. Многие страны требуют 6 месяцев действия после выезда, проверьте заранее.",
  },
  official: "Проверить официальные правила",
  addPassport: "Указать паспорт",
  confirmPassport: "Подтвердить паспорт",
  disclaimer: "Правила меняются, проверяйте перед бронированием.",
  passports: {
    title: "Паспорта",
    hint: "Страны, паспорта которых у вас есть. По ним поездки показывают, что требует каждая страна.",
    save: "Сохранить паспорта",
    saved: "Сохранено.",
  },
};

export default entry;
